/**
 * Payment hardening: an order only turns paid from a verified Stripe session,
 * the signed webhook, or (with no Stripe key at all) the preview shortcut.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  confirmPaymentFlow,
  handleStripeWebhook,
  verifyPaidSession,
  type CheckoutSessionLike,
  type OrderRow,
  type PaymentStore,
  type StaffFlag,
  type TenantRow,
  type WebhookEvent,
} from "./payments.ts";
import type { MatchTenant } from "./dealer-match.ts";

const NOW = new Date("2026-10-01T21:00:00Z");

function order(over: Partial<OrderRow> = {}): OrderRow {
  return {
    id: 7,
    user_id: "user-a",
    tenant_id: 3,
    plan: "site",
    amount_pence: 249_900,
    status: "pending",
    kind: "subscription",
    site_count: 1,
    stripe_session_id: "cs_test_1",
    ...over,
  };
}

function session(over: Partial<CheckoutSessionLike> = {}): CheckoutSessionLike {
  return {
    id: "cs_test_1",
    status: "complete",
    payment_status: "paid",
    amount_total: 249_900,
    currency: "gbp",
    mode: "subscription",
    metadata: { order_id: "7", tenant_id: "3", plan: "group", billing: "subscription" },
    subscription: "sub_1",
    customer: "cus_1",
    ...over,
  };
}

function memoryStore(
  o: OrderRow | null,
  opts: {
    failWrites?: boolean;
    tenantOwner?: string;
    tenant?: Partial<TenantRow>;
    otherPaid?: number[];
    tenants?: MatchTenant[];
    failMatch?: boolean;
  } = {},
) {
  const calls: { op: string; id: number | string; patch?: unknown }[] = [];
  const state = { order: o ? { ...o } : null };
  const flags: StaffFlag[] = [];
  const store: PaymentStore = {
    async loadOrder(id) {
      return state.order && state.order.id === id ? { ...state.order } : null;
    },
    async loadTenant() {
      return { user_id: opts.tenantOwner ?? "user-a", status: "briefing", trial_ends_at: null, ...opts.tenant };
    },
    async updateTenant(id, patch) {
      if (opts.failWrites) throw new Error("update tenant: permission denied");
      calls.push({ op: "updateTenant", id, patch });
    },
    async markOrderPaid(id, fields) {
      if (opts.failWrites) throw new Error("mark order paid: permission denied");
      calls.push({ op: "markOrderPaid", id, patch: fields });
      if (state.order) state.order.status = "paid";
    },
    async cancelBySubscription(id) {
      if (opts.failWrites) throw new Error("cancel tenant: permission denied");
      calls.push({ op: "cancel", id });
    },
    async otherPaidOrderIds() {
      return opts.otherPaid ?? [];
    },
    async listTenantsForMatch() {
      if (opts.failMatch) throw new Error("list tenants: permission denied");
      return opts.tenants ?? [];
    },
    async flagForStaff(flag) {
      flags.push(flag);
    },
    async seedPaid(id, actor) {
      calls.push({ op: "seed", id, patch: actor });
    },
  };
  return { store, calls, state, flags };
}

function quietLog() {
  const lines: string[] = [];
  return {
    lines,
    log: {
      error: (...a: unknown[]) => lines.push(`error ${a.map(String).join(" ")}`),
      warn: (...a: unknown[]) => lines.push(`warn ${a.map(String).join(" ")}`),
    },
  };
}

const noRetrieve = async (): Promise<CheckoutSessionLike> => {
  throw new Error("retrieveSession should not be called");
};

// ---- confirmPayment ------------------------------------------------------

test("with a Stripe key set, the preview shortcut is refused and nothing is written", async () => {
  const { store, calls } = memoryStore(order());
  const { log, lines } = quietLog();
  const r = await confirmPaymentFlow(
    { stripeSecret: "sk_live_configured", userId: "user-a", store, retrieveSession: noRetrieve, log, now: NOW },
    { previewOrderId: 7 },
  );
  assert.deepEqual(r, { ok: false, reason: "preview_disabled" });
  assert.equal(calls.length, 0);
  assert.ok(lines.some((l) => l.includes("preview confirmation refused")));
});

test("without a Stripe key, the preview shortcut still marks the caller's own order paid", async () => {
  const { store, calls } = memoryStore(order({ stripe_session_id: null }));
  const { log } = quietLog();
  const r = await confirmPaymentFlow(
    { stripeSecret: undefined, userId: "user-a", store, retrieveSession: noRetrieve, log, now: NOW },
    { previewOrderId: 7 },
  );
  assert.equal(r.ok, true);
  assert.deepEqual(
    calls.map((c) => c.op),
    ["updateTenant", "markOrderPaid", "seed"],
  );
  assert.equal((calls[0].patch as { status: string }).status, "subscribed");
});

test("without a key, the preview shortcut still refuses someone else's order", async () => {
  const { store, calls } = memoryStore(order({ user_id: "user-b" }));
  const r = await confirmPaymentFlow(
    { stripeSecret: undefined, userId: "user-a", store, retrieveSession: noRetrieve, log: quietLog().log },
    { previewOrderId: 7 },
  );
  assert.equal(r.ok, false);
  assert.equal(calls.length, 0);
});

test("a verified Checkout session marks the order paid; plan and billing come from the order row", async () => {
  const { store, calls, state } = memoryStore(order());
  let retrieved = "";
  const r = await confirmPaymentFlow(
    {
      stripeSecret: "sk_live_configured",
      userId: "user-a",
      store,
      retrieveSession: async (id) => {
        retrieved = id;
        return session();
      },
      log: quietLog().log,
      now: NOW,
    },
    { sessionId: "cs_test_1" },
  );
  assert.equal(r.ok, true);
  assert.equal(retrieved, "cs_test_1");
  assert.equal(state.order?.status, "paid");
  const tenantPatch = calls.find((c) => c.op === "updateTenant")?.patch as Record<string, unknown>;
  // metadata said "group"; the order row says "site" and wins.
  assert.equal(tenantPatch.plan, "site");
  assert.equal(tenantPatch.status, "subscribed");
  assert.equal(tenantPatch.stripe_subscription_id, "sub_1");
  assert.equal(tenantPatch.stripe_customer_id, "cus_1");
  // Order is marked paid after the tenant update.
  assert.deepEqual(
    calls.map((c) => c.op),
    ["updateTenant", "markOrderPaid", "seed"],
  );
});

test("trial payment reserves setup without starting or overwriting the clock", async () => {
  const { store, calls } = memoryStore(order({ plan: "pilot", kind: "trial", amount_pence: 50_000 }));
  const r = await confirmPaymentFlow(
    {
      stripeSecret: "sk",
      userId: "user-a",
      store,
      retrieveSession: async () => session({ amount_total: 50_000 }),
      log: quietLog().log,
      now: NOW,
    },
    { sessionId: "cs_test_1" },
  );
  assert.equal(r.ok, true);
  const p = calls[0].patch as Record<string, unknown>;
  assert.equal(p.status, "trial");
  assert.equal(p.billing, "trial");
  assert.equal(Object.hasOwn(p, "trial_ends_at"), false);
});

test("sessions that are not proof of payment for this order are refused", async () => {
  const cases: [string, Partial<CheckoutSessionLike>, Partial<OrderRow>][] = [
    ["session_not_complete", { status: "open" }, {}],
    ["session_not_paid", { payment_status: "unpaid" }, {}],
    ["amount_mismatch", { amount_total: 100 }, {}],
    ["currency_mismatch", { currency: "usd" }, {}],
    ["session_mismatch", { id: "cs_other" }, {}],
    ["not_your_order", {}, { user_id: "user-b" }],
  ];
  for (const [reason, s, o] of cases) {
    const { store, calls } = memoryStore(order(o));
    const r = await confirmPaymentFlow(
      { stripeSecret: "sk", userId: "user-a", store, retrieveSession: async () => session(s), log: quietLog().log },
      { sessionId: "cs_test_1" },
    );
    assert.deepEqual(r, { ok: false, reason }, reason);
    assert.equal(calls.length, 0, reason);
  }
  const { store } = memoryStore(order());
  const r = await confirmPaymentFlow(
    {
      stripeSecret: "sk",
      userId: "user-a",
      store,
      retrieveSession: async () => session({ metadata: { order_id: "99" } }),
      log: quietLog().log,
    },
    { sessionId: "cs_test_1" },
  );
  assert.deepEqual(r, { ok: false, reason: "order_not_found" });
});

test("verifyPaidSession accepts an order whose session id was never recorded", () => {
  assert.deepEqual(verifyPaidSession(session(), order({ stripe_session_id: null })), { ok: true });
});

test("an order that is already paid is not written again", async () => {
  const { store, calls } = memoryStore(order({ status: "paid" }));
  const r = await confirmPaymentFlow(
    { stripeSecret: "sk", userId: "user-a", store, retrieveSession: async () => session(), log: quietLog().log },
    { sessionId: "cs_test_1" },
  );
  assert.equal(r.ok, true);
  assert.equal(calls.length, 0);
});

// ---- webhook --------------------------------------------------------------

const completed = (s: CheckoutSessionLike = session()): WebhookEvent => ({
  id: "evt_1",
  type: "checkout.session.completed",
  data: { object: s as unknown as Record<string, unknown> },
});

function hookDeps(store: PaymentStore | null, event: WebhookEvent | Error) {
  const q = quietLog();
  return {
    q,
    deps: {
      stripeSecret: "sk",
      webhookSecret: "whsec_configured",
      store,
      constructEvent: () => {
        if (event instanceof Error) throw event;
        return event;
      },
      log: q.log,
      now: NOW,
    },
  };
}

test("webhook answers 500 with a clear log line when SUPABASE_SERVICE_ROLE_KEY is missing", async () => {
  const { deps, q } = hookDeps(null, completed());
  const r = await handleStripeWebhook(deps, "{}", "t=1,v1=x");
  assert.equal(r.status, 500);
  assert.ok(q.lines.some((l) => l.startsWith("error") && l.includes("SUPABASE_SERVICE_ROLE_KEY is not configured")));
});

test("webhook keeps a bad signature at 400", async () => {
  const { deps } = hookDeps(memoryStore(order()).store, new Error("No signatures found"));
  const r = await handleStripeWebhook(deps, "{}", "bad");
  assert.equal(r.status, 400);
});

test("webhook answers 500 when the Stripe key or webhook secret is missing", async () => {
  const a = hookDeps(memoryStore(order()).store, completed());
  assert.equal((await handleStripeWebhook({ ...a.deps, stripeSecret: undefined }, "{}", "s")).status, 500);
  assert.equal((await handleStripeWebhook({ ...a.deps, webhookSecret: " " }, "{}", "s")).status, 500);
});

test("webhook answers 500 when the database write fails, so Stripe retries", async () => {
  const { deps, q } = hookDeps(memoryStore(order(), { failWrites: true }).store, completed());
  const r = await handleStripeWebhook(deps, "{}", "s");
  assert.equal(r.status, 500);
  assert.ok(q.lines.some((l) => l.includes("database write failed")));
});

test("webhook marks a verified paid session's order paid", async () => {
  const m = memoryStore(order());
  const { deps } = hookDeps(m.store, completed());
  const r = await handleStripeWebhook(deps, "{}", "s");
  assert.deepEqual(r, { status: 200, body: "ok" });
  assert.equal(m.state.order?.status, "paid");
});

test("webhook does not mark an unpaid completed session paid", async () => {
  const m = memoryStore(order());
  const { deps } = hookDeps(m.store, completed(session({ payment_status: "unpaid" })));
  const r = await handleStripeWebhook(deps, "{}", "s");
  assert.equal(r.status, 200);
  assert.equal(m.calls.length, 0);
  assert.equal(m.state.order?.status, "pending");
});

test("webhook refuses a paid session whose amount does not match the order", async () => {
  const m = memoryStore(order());
  const { deps, q } = hookDeps(m.store, completed(session({ amount_total: 1 })));
  const r = await handleStripeWebhook(deps, "{}", "s");
  assert.equal(r.status, 422);
  assert.equal(m.calls.length, 0);
  assert.ok(q.lines.some((l) => l.includes("amount_mismatch")));
});

test("webhook cancels on subscription deleted and ignores other events", async () => {
  const m = memoryStore(order());
  const del = hookDeps(m.store, { type: "customer.subscription.deleted", data: { object: { id: "sub_1" } } });
  assert.equal((await handleStripeWebhook(del.deps, "{}", "s")).status, 200);
  assert.deepEqual(m.calls, [{ op: "cancel", id: "sub_1" }]);
  const other = hookDeps(null, { type: "invoice.created", data: { object: {} } });
  assert.deepEqual(await handleStripeWebhook(other.deps, "{}", "s"), { status: 200, body: "ignored" });
  // Invoice events are handled now: with no database they answer 500 so Stripe retries.
  const inv = hookDeps(null, { type: "invoice.payment_failed", data: { object: {} } });
  assert.equal((await handleStripeWebhook(inv.deps, "{}", "s")).status, 500);
});

test("an order pointing at another account's site is never applied", async () => {
  const pre = memoryStore(order({ stripe_session_id: null }), { tenantOwner: "user-b" });
  const r1 = await confirmPaymentFlow(
    { stripeSecret: undefined, userId: "user-a", store: pre.store, retrieveSession: noRetrieve, log: quietLog().log },
    { previewOrderId: 7 },
  );
  assert.deepEqual(r1, { ok: false, reason: "tenant_not_owned" });
  assert.equal(pre.calls.length, 0);

  const hook = memoryStore(order(), { tenantOwner: "user-b" });
  const { deps } = hookDeps(hook.store, completed());
  const r2 = await handleStripeWebhook(deps, "{}", "s");
  assert.equal(r2.status, 422);
  assert.equal(hook.calls.length, 0);
});

test("a session id is always checked with Stripe, even if a preview order id is also sent", async () => {
  const { store, calls } = memoryStore(order());
  let retrieved = false;
  const r = await confirmPaymentFlow(
    {
      stripeSecret: "sk",
      userId: "user-a",
      store,
      retrieveSession: async () => {
        retrieved = true;
        return session({ payment_status: "unpaid" });
      },
      log: quietLog().log,
    },
    { sessionId: "cs_test_1", previewOrderId: 7 },
  );
  assert.equal(retrieved, true);
  assert.deepEqual(r, { ok: false, reason: "session_not_paid" });
  assert.equal(calls.length, 0);
});

// ---- duplicate payments and look-alike dealerships (follow-ups) ----------

test("a second paid checkout never overwrites the stored subscription; staff are flagged", async () => {
  // Two Checkout tabs for one site, both paid: sub_1 landed first.
  const m = memoryStore(order({ id: 8, stripe_session_id: "cs_test_2" }), {
    tenant: { status: "subscribed", stripe_subscription_id: "sub_1" },
    otherPaid: [7],
  });
  let thankYou = 0;
  const { deps } = hookDeps(
    m.store,
    completed(session({ id: "cs_test_2", subscription: "sub_2", metadata: { order_id: "8" } })),
  );
  const r = await handleStripeWebhook({ ...deps, onPaid: async () => void thankYou++ }, "{}", "s");
  assert.deepEqual(r, { status: 200, body: "ok" });
  assert.equal(m.calls.filter((c) => c.op === "updateTenant").length, 0, "tenant left alone");
  assert.equal(m.calls.filter((c) => c.op === "seed").length, 0);
  assert.equal(m.state.order?.status, "paid", "the money was taken, so the order is recorded");
  assert.equal(m.flags.length, 1);
  assert.equal(m.flags[0]!.kind, "duplicate_payment");
  assert.equal(m.flags[0]!.dedupeKey, "duplicate-payment:order:8");
  assert.match(m.flags[0]!.body, /keeps subscription sub_1/);
  assert.match(m.flags[0]!.body, /cancel sub_2 in Stripe/);
  assert.equal(thankYou, 0, "no thank-you email for a duplicate");
});

test("paidOrderConflict allows first payments, retries, conversions and re-buys after cancel", async () => {
  const { paidOrderConflict } = await import("./payments.ts");
  assert.equal(paidOrderConflict({ status: "briefing" }, { kind: "subscription" }, "sub_1", [7]), null);
  assert.equal(paidOrderConflict({ status: "subscribed", stripe_subscription_id: "sub_1" }, { kind: "subscription" }, "sub_1", [7]), null);
  assert.equal(paidOrderConflict({ status: "trial" }, { kind: "convert" }, "sub_9", [5]), null);
  assert.equal(paidOrderConflict({ status: "cancelled", stripe_subscription_id: "sub_1" }, { kind: "subscription" }, "sub_2", [7]), null);
  // Partial earlier failure (tenant written, order not): no other paid order, so not a duplicate.
  assert.equal(paidOrderConflict({ status: "trial" }, { kind: "trial" }, null, []), null);
  assert.deepEqual(paidOrderConflict({ status: "trial" }, { kind: "trial" }, null, [5]), { reason: "already_paid" });
  assert.deepEqual(
    paidOrderConflict({ status: "live", stripe_subscription_id: "sub_1" }, { kind: "subscription" }, "sub_2", [7]),
    { reason: "active_subscription" },
  );
});

test("a paid order that looks like an existing dealership is flagged, not blocked", async () => {
  const m = memoryStore(order(), {
    tenant: { name: "St. John's Motors & Sons Limited", email: "Sales@StJohns.example" },
    tenants: [
      { id: 3, name: "St. John's Motors & Sons Limited", status: "briefing" },
      { id: 11, name: "st johns motors and sons", status: "live" },
      { id: 12, name: "Other Cars", email: "sales@stjohns.example", status: "subscribed" },
      { id: 13, name: "St Johns Motors and Sons", status: "cancelled" },
    ],
  });
  const { deps } = hookDeps(m.store, completed());
  const r = await handleStripeWebhook(deps, "{}", "s");
  assert.deepEqual(r, { status: 200, body: "ok" });
  assert.equal(m.calls.filter((c) => c.op === "updateTenant").length, 1, "still applied");
  assert.equal(m.flags.length, 1);
  assert.equal(m.flags[0]!.kind, "similar_dealer");
  assert.match(m.flags[0]!.body, /#11 st johns motors and sons \(live\) has a similar name\./);
  assert.match(m.flags[0]!.body, /#12 Other Cars \(subscribed\) has the same email\./);
  assert.doesNotMatch(m.flags[0]!.body, /#13|#3 /);
});

test("the look-alike check failing never fails the payment", async () => {
  const m = memoryStore(order(), { tenant: { name: "Northbridge" }, failMatch: true });
  const { deps, q } = hookDeps(m.store, completed());
  const r = await handleStripeWebhook(deps, "{}", "s");
  assert.deepEqual(r, { status: 200, body: "ok" });
  assert.equal(m.state.order?.status, "paid");
  assert.ok(q.lines.some((l) => l.includes("similar dealership check failed")));
});

test("a replay after refund cannot restore the package or repeat onboarding", async () => {
  const m = memoryStore(order({status:"refunded"}), {tenant:{status:"refunded"}});
  const { deps } = hookDeps(m.store, completed());
  let messages = 0;
  const response = await handleStripeWebhook({...deps, onPaid:async () => { messages++; }}, "{}", "sig");
  assert.equal(response.status, 200);
  assert.equal(m.state.order?.status, "refunded");
  assert.equal(messages, 0);
  const result = await confirmPaymentFlow({userId:"user-a", stripeSecret:"sk_test", store:m.store,
    log:quietLog().log, retrieveSession:async () => session()}, {sessionId:"cs_test_1"});
  assert.equal(result.ok, false);
  assert.equal(m.calls.length, 0);
});

test("a mismatched dealership reference cannot start onboarding", async () => {
  const m = memoryStore(order());
  const { deps } = hookDeps(m.store, completed(session({metadata:{order_id:"7",tenant_id:"55"}})));
  assert.equal((await handleStripeWebhook(deps,"{}","sig")).status,422);
  assert.equal(m.calls.length,0);
});

test("an interrupted order receipt retries the paid pilot once without resetting acceptance", async () => {
  const m = memoryStore(order({kind:"trial",amount_pence:150000}));
  const base = m.store.markOrderPaid;
  let interrupted = true;
  const tenant = await m.store.loadTenant(3);
  m.store.loadTenant = async () => ({ ...tenant! });
  m.store.updateTenant = async (_,patch) => { Object.assign(tenant!,patch); };
  m.store.markOrderPaid = async (...args) => {
    if (interrupted) { interrupted = false; throw new Error("receipt unavailable"); }
    await base(...args);
  };
  const { deps } = hookDeps(m.store,completed(session({subscription:null,mode:"payment",amount_total:150000})));
  assert.equal((await handleStripeWebhook(deps,"{}","sig")).status,500);
  assert.equal(m.state.order?.status,"pending");
  assert.equal((await handleStripeWebhook(deps,"{}","sig")).status,200);
  assert.equal(m.state.order?.status,"paid");
  assert.equal(tenant!.trial_ends_at,null);
  tenant!.trial_ends_at="2027-02-01T09:00:00Z";
  assert.equal((await handleStripeWebhook(deps,"{}","sig")).status,200);
  assert.equal(tenant!.trial_ends_at,"2027-02-01T09:00:00Z");
  assert.equal(m.calls.filter(c=>c.op==="seed").length,1);
});

test("Stripe SDK verifies signed fictional checkout, retry and subscription cancellation offline", async () => {
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe("sk_test_offline");
  const secret = "whsec_fixture_only";
  const m = memoryStore(order({ kind: "subscription", amount_pence: 450000 }));
  const { deps } = hookDeps(m.store, completed());
  const send = (event: WebhookEvent, tamper = false) => {
    const payload = JSON.stringify({ ...event, livemode: false, object: "event" });
    const sig = stripe.webhooks.generateTestHeaderString({ payload, secret });
    return handleStripeWebhook({ ...deps, webhookSecret: secret,
      constructEvent: (body, signature, key) => stripe.webhooks.constructEvent(body,signature,key) as unknown as WebhookEvent,
    }, tamper ? payload + " " : payload, sig);
  };
  const paid = completed(session({ amount_total:450000, metadata:{ order_id:"7",tenant_id:"3",user_id:"user-a",kind:"subscription" } }));
  assert.equal((await send(paid,true)).status,400);
  assert.equal(m.calls.length,0);
  assert.equal((await send(paid)).status,200);
  assert.equal((await send(paid)).status,200);
  assert.equal((await send({type:"customer.subscription.deleted",data:{object:{id:"sub_1"}}})).status,200);
  assert.deepEqual(m.calls.map(x=>x.op),["updateTenant","markOrderPaid","seed","cancel"]);
  assert.equal(m.calls.at(-1)?.id,"sub_1");
});

test("signed events cannot cross Stripe modes or apply test payments to the live database", async () => {
  for (const [liveOnly, key, livemode] of [
    [true, "sk_test_fixture", false],
    [true, "sk_live_fixture", undefined],
    [false, "rk_live_fixture", false],
    [false, "sk_test_fixture", true],
  ] as const) {
    const m = memoryStore(order());
    const { deps } = hookDeps(m.store, { ...completed(), livemode });
    const r = await handleStripeWebhook({ ...deps, stripeSecret: key, liveOnly }, "{}", "s");
    assert.equal(r.status, 400);
    assert.equal(m.state.order?.status, "pending");
  }
  for (const live of [true, false]) {
    const m = memoryStore(order());
    const { deps } = hookDeps(m.store, { ...completed(), livemode: live });
    const stripeSecret = live ? "sk_live_fixture" : "sk_test_fixture";
    const r = await handleStripeWebhook({ ...deps, stripeSecret, liveOnly: live }, "{}", "s");
    assert.equal(r.status, 200);
    assert.equal(m.state.order?.status, "paid");
  }
});
