import { test } from "node:test";
import assert from "node:assert/strict";
import { handleStripeWebhook, type WebhookDeps } from "./payments.ts";

const session = { id: "cs_1", payment_status: "paid", amount_total: 400_000, metadata: { kind: "plan_change", tenant_id: "4", change_id: "9" } };
const deps = (planChange?: WebhookDeps["planChange"]): WebhookDeps => ({
  stripeSecret: "x",
  webhookSecret: "y",
  store: {} as never,
  constructEvent: () => ({ id: "evt_1", type: "checkout.session.completed", data: { object: session } }) as never,
  log: { error: () => {}, warn: () => {}, info: () => {} } as never,
  planChange,
});

test("a paid plan change session goes to the plan change handler, never the order path", async () => {
  const seen: unknown[] = [];
  const r = await handleStripeWebhook(deps(async (s) => { seen.push(s); return { status: 200, body: "plan change applied" }; }), "{}", "sig");
  assert.deepEqual(r, { status: 200, body: "plan change applied" });
  assert.equal((seen[0] as { id: string }).id, "cs_1");
});

test("unwired plan change answers 500 so Stripe retries", async () => {
  assert.equal((await handleStripeWebhook(deps(), "{}", "sig")).status, 500);
});

test("subscription updated goes to the booked plan change handler when wired, ignored when not", async () => {
  const ev = { id: "evt_2", type: "customer.subscription.updated", data: { object: { id: "sub_1" } } };
  const seen: string[] = [];
  const wired: WebhookDeps = { ...deps(), constructEvent: () => ev as never, planSchedule: async (id) => { seen.push(id); return { status: 200, body: "booked plan change landed" }; } };
  assert.deepEqual(await handleStripeWebhook(wired, "{}", "sig"), { status: 200, body: "booked plan change landed" });
  assert.deepEqual(seen, ["sub_1"]);
  assert.deepEqual(await handleStripeWebhook({ ...deps(), constructEvent: () => ev as never }, "{}", "sig"), { status: 200, body: "ignored" });
});

test("expired or failed plan change Checkout goes to the expiry handler; other expiries are ignored", async () => {
  const seen: string[] = [];
  const planChangeExpired: WebhookDeps["planChangeExpired"] = async (s) => { seen.push(s.id); return { status: 200, body: "plan change cancelled" }; };
  for (const type of ["checkout.session.expired", "checkout.session.async_payment_failed"]) {
    const ev = { id: "evt_3", type, data: { object: { id: "cs_9", metadata: { kind: "plan_change", tenant_id: "4", change_id: "9" } } } };
    assert.deepEqual(await handleStripeWebhook({ ...deps(), constructEvent: () => ev as never, planChangeExpired }, "{}", "sig"), { status: 200, body: "plan change cancelled" });
  }
  assert.deepEqual(seen, ["cs_9", "cs_9"]);
  const order = { id: "evt_4", type: "checkout.session.expired", data: { object: { id: "cs_o", metadata: { order_id: "1" } } } };
  assert.deepEqual(await handleStripeWebhook({ ...deps(), constructEvent: () => order as never, planChangeExpired }, "{}", "sig"), { status: 200, body: "ignored" });
});

import { closeUnpaidOrder, type SupabaseLike } from "./payments.ts";

function fixture(status = "pending", current = "cs_current", fail = false) {
  const row: Record<string, unknown> = { id: 9, tenant_id: 4, stripe_session_id: current, status };
  const db = {
    from(table: string) {
      assert.equal(table, "orders");
      return { update(patch: Record<string, unknown>) {
        let match = true;
        return {
          eq(key: string, value: unknown) { match = match && row[key] === value; return this; },
          select() {
            if (fail) return { data: null, error: { message: "retry" } };
            if (match) Object.assign(row, patch);
            return { data: match ? [{ id: 9 }] : [], error: null };
          },
        };
      } };
    },
  };
  const deliver = (type: string, payment_status = "unpaid", kind = "trial") => {
    const object = { id: "cs_current", payment_status, metadata: { kind, order_id: "9", tenant_id: "4" } };
    return handleStripeWebhook({
      ...deps(), constructEvent: () => ({ type, data: { object } }),
      orderClosed: (s, outcome) => closeUnpaidOrder(db as unknown as SupabaseLike, s, outcome),
      planChangeExpired: async () => { throw new Error("wrong handler"); },
    }, "{}", "sig");
  };
  return { row, deliver };
}

test("standard order outcomes are idempotent and never touch the tenant", async () => {
  for (const kind of ["trial", "convert", "subscription"]) {
    for (const [event, status] of [["checkout.session.expired", "expired"], ["checkout.session.async_payment_failed", "failed"]]) {
      const { row, deliver } = fixture();
      assert.equal((await deliver(event, "unpaid", kind)).body, status);
      assert.equal((await deliver(event, "unpaid", kind)).body, "unchanged");
      assert.equal(row.status, status);
    }
  }
});

test("late delivery cannot overwrite a paid, refunded, cancelled or replaced checkout", async () => {
  for (const f of [fixture("paid"), fixture("refunded"), fixture("cancelled"), fixture("pending", "cs_new")]) {
    const before = { ...f.row };
    assert.equal((await f.deliver("checkout.session.expired")).body, "unchanged");
    assert.deepEqual(f.row, before);
  }
  const f = fixture();
  await f.deliver("checkout.session.expired", "paid");
  await f.deliver("checkout.session.expired", "unpaid", "balance");
  assert.equal(f.row.status, "pending");
});

test("failed closure writes return a retryable response", async () => {
  assert.equal((await fixture("pending", "cs_current", true).deliver("checkout.session.expired")).status, 500);
});
