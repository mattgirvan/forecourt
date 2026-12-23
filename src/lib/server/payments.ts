/**
 * Payment confirmation rules, shared by the account page (confirmPayment) and
 * the Stripe webhook. Kept free of framework and `@/` imports so it can be
 * unit tested with plain `node --test`.
 *
 * The one rule: an order only becomes paid from a Stripe Checkout session we
 * retrieved (or received signed) and checked against the order row, or, when
 * no Stripe secret key is configured at all, from the preview shortcut.
 * Card data never passes through here; we only read Stripe's session summary.
 */
import { normalizePlan, type BillingKind, type PlanId } from "../catalog.ts";
import { dealerMatchNote, similarPaidTenants, type MatchTenant } from "./dealer-match.ts";
import { DUPLICATE_FLAG_TITLE } from "./refund-target.ts";
import {
  PAYMENT_FAILED_TITLE,
  PAYMENT_RECOVERED_TITLE,
  handleInvoiceEvent,
  isInvoiceEvent,
  type InvoiceDeps,
  type InvoiceLike,
} from "./payment-issues.ts";

export type OrderRow = {
  id: number;
  user_id: string;
  tenant_id: number | null;
  plan: string;
  amount_pence: number;
  status: string;
  kind?: string | null;
  site_count?: number | null;
  stripe_session_id?: string | null;
};

type StripeRef = string | { id: string } | null | undefined;

export type CheckoutSessionLike = {
  id: string;
  status?: string | null;
  payment_status?: string | null;
  amount_total?: number | null;
  currency?: string | null;
  mode?: string | null;
  metadata?: Record<string, string> | null;
  subscription?: StripeRef;
  customer?: StripeRef;
};

export type TenantPaidPatch = {
  status: "trial" | "subscribed";
  plan: PlanId;
  billing: BillingKind;
  trial_ends_at?: string | null;
  stripe_subscription_id?: string;
  stripe_customer_id?: string;
};

export type TenantRow = {
  user_id: string;
  status: string | null;
  trial_ends_at: string | null;
  stripe_subscription_id?: string | null;
  name?: string | null;
  email?: string | null;
};

/** Something staff must look at. Recorded on the file and, when email is on, sent to the team. */
export type StaffFlag = {
  tenantId: number;
  kind: "duplicate_payment" | "similar_dealer" | "balance_paid" | "payment_failed" | "payment_recovered";
  title: string;
  body: string;
  /** One flag per order and kind, so retries never repeat it. */
  dedupeKey: string;
};

/** Writes the confirmation needs. Every method throws on a database error. */
export interface PaymentStore {
  loadOrder(id: number): Promise<OrderRow | null>;
  loadTenant(id: number): Promise<TenantRow | null>;
  updateTenant(id: number, patch: TenantPaidPatch): Promise<void>;
  markOrderPaid(
    id: number,
    fields: { stripe_session_id?: string; stripe_subscription_id?: string | null },
  ): Promise<void>;
  cancelBySubscription(subscriptionId: string): Promise<void>;
  /**
   * Write the site's subscription only if it still holds `expected` (null for
   * empty). True if this call wrote it. Optional: stores without it skip the check.
   */
  claimSubscription?(tenantId: number, expected: string | null, incoming: string): Promise<boolean>;
  /**
   * Set the site's status only if it still holds `expected` (null for empty).
   * True if this call set it. Closes the race where two trial payments both
   * read "briefing". Optional: stores without it skip the check.
   */
  claimStatus?(tenantId: number, expected: string | null, next: string): Promise<boolean>;
  /** Ids of this tenant's other orders already marked paid. */
  otherPaidOrderIds(tenantId: number, exceptOrderId: number): Promise<number[]>;
  /** Tenants to compare a new paid order against. Best effort. */
  listTenantsForMatch(): Promise<MatchTenant[]>;
  /** Record a staff flag. Must never throw. */
  flagForStaff(flag: StaffFlag): Promise<void>;
  /** Puts the order on the build board. Failures are logged, not fatal. */
  seedPaid(tenantId: number, actor: string): Promise<void>;
}

export type Logger = { error: (...a: unknown[]) => void; warn: (...a: unknown[]) => void };



function refId(ref: StripeRef): string | null {
  if (!ref) return null;
  return typeof ref === "string" ? ref : ref.id ?? null;
}

export function orderBilling(order: Pick<OrderRow, "kind" | "plan">): BillingKind {
  return order.kind === "trial" || order.plan === "pilot" ? "trial" : "subscription";
}

/**
 * Is this Stripe session proof that `order` is paid? Checks it is complete
 * and paid, that it was created for this order, that the order has not been
 * pointed at a different session, and that Stripe charged the order amount
 * in GBP. `userId`, when given, must own the order.
 */
export function verifyPaidSession(
  session: CheckoutSessionLike,
  order: OrderRow | null,
  opts: { userId?: string } = {},
): { ok: true } | { ok: false; reason: string } {
  if (!order) return { ok: false, reason: "order_not_found" };
  if (opts.userId !== undefined && order.user_id !== opts.userId) return { ok: false, reason: "not_your_order" };
  if (session.status !== "complete") return { ok: false, reason: "session_not_complete" };
  if (session.payment_status !== "paid") return { ok: false, reason: "session_not_paid" };
  if (session.metadata?.order_id !== String(order.id)) return { ok: false, reason: "order_mismatch" };
  if (session.metadata?.tenant_id != null && session.metadata.tenant_id !== String(order.tenant_id)) {
    return { ok: false, reason: "tenant_mismatch" };
  }
  if (session.metadata?.user_id != null && session.metadata.user_id !== order.user_id) {
    return { ok: false, reason: "user_mismatch" };
  }
  if (order.stripe_session_id && order.stripe_session_id !== session.id) {
    return { ok: false, reason: "session_mismatch" };
  }
  if ((session.currency ?? "").toLowerCase() !== "gbp") return { ok: false, reason: "currency_mismatch" };
  if (session.amount_total !== order.amount_pence) return { ok: false, reason: "amount_mismatch" };
  if (order.status !== "pending" && order.status !== "paid") return { ok: false, reason: "order_closed" };
  return { ok: true };
}

/** Tenant fields a confirmed order sets. Plan and billing come from our order row, not the client. */
export function paidTenantPatch(
  order: OrderRow,
  session: Pick<CheckoutSessionLike, "subscription" | "customer"> | null,
  _current: { trial_ends_at: string | null } | null,
  _now?: Date,
): TenantPaidPatch {
  const billing = orderBilling(order);
  const plan = normalizePlan(order.plan);
  const patch: TenantPaidPatch = {
    status: billing === "trial" ? "trial" : "subscribed",
    plan,
    billing,
    // Owner acceptance sets the pilot deadline. Even a late payment retry
    // must never write an older value over that date.
    ...(billing === "subscription" ? { trial_ends_at: null } : {}),
  };
  const sub = refId(session?.subscription);
  const customer = refId(session?.customer);
  if (sub) patch.stripe_subscription_id = sub;
  if (customer) patch.stripe_customer_id = customer;
  return patch;
}

/**
 * Apply a confirmed payment. Tenant first, order last, so "order paid" always
 * means the tenant was updated too and a retry after a failure redoes both.
 */
/**
 * A second paid order for a site that already has a running package (two
 * Checkout tabs both paid, say). The tenant must keep the subscription it
 * has: overwriting it would orphan a subscription that nobody marks live.
 */
export function paidOrderConflict(
  current: Pick<TenantRow, "status" | "stripe_subscription_id">,
  order: Pick<OrderRow, "kind">,
  incomingSubscription: string | null,
  otherPaidOrders: number[],
): null | { reason: "active_subscription" | "already_paid" } {
  const status = current.status || "briefing";
  if (status === "briefing" || status === "cancelled" || status === "refunded") return null;
  // A retry of the payment that set this subscription.
  if (incomingSubscription && current.stripe_subscription_id === incomingSubscription) return null;
  // A paid trial converting is the one expected second payment.
  if (order.kind === "convert" && !current.stripe_subscription_id) return null;
  // A different subscription already on a running site is a duplicate, even in
  // the moment before the first order is marked paid.
  if (incomingSubscription && current.stripe_subscription_id && current.stripe_subscription_id !== incomingSubscription) {
    return { reason: "active_subscription" };
  }
  if (!otherPaidOrders.length) return null;
  return { reason: current.stripe_subscription_id ? "active_subscription" : "already_paid" };
}

/** The staff note for a duplicate payment. Says exactly what to undo, and how not to. */
export function duplicateNote(d: {
  orderId: number;
  sessionId: string | null;
  incoming: string | null;
  others: number[];
  kept: string | null;
  trial: boolean;
}): string {
  const paid = `Order #${d.orderId} was paid (Stripe session ${d.sessionId ?? "none"}${d.incoming ? `, subscription ${d.incoming}` : ""})`;
  const prior = d.others.length
    ? `but this site already had paid order${d.others.length > 1 ? "s" : ""} #${d.others.join(", #")}.`
    : `but this site already has subscription ${d.kept ?? "on file"}.`;
  const what = d.trial ? "the duplicate trial fee" : "the duplicate setup";
  return [
    `${paid} ${prior}`,
    "The site was not changed.",
    d.kept ? `It keeps subscription ${d.kept}.` : "",
    `Refund ${what}${d.incoming ? ` and cancel ${d.incoming}` : ""} in Stripe.`,
    "Don't use Office Refund for this: it is for the site's own payment and would end the real package.",
  ]
    .filter(Boolean)
    .join(" ");
}

export type ApplyResult = { applied: "tenant_updated" | "order_only" | "already_paid"; flags: StaffFlag[] };

/**
 * Apply a confirmed payment. Tenant first, order last, so "order paid" always
 * means the tenant was updated too and a retry after a failure redoes both.
 * If the site already has a running package, the tenant is left alone, the
 * order is still recorded as paid (the money was taken) and staff are flagged.
 */
export async function applyPaidOrder(
  store: PaymentStore,
  order: OrderRow,
  session: CheckoutSessionLike | null,
  actor: string,
  log: Logger,
  now: Date = new Date(),
): Promise<ApplyResult> {
  if (order.status === "paid") return { applied: "already_paid", flags: [] };
  if (order.status !== "pending") throw new PaymentRefused("order_closed", "Order is no longer pending");
  const flags: StaffFlag[] = [];
  let applied: ApplyResult["applied"] = "order_only";
  const incoming = refId(session?.subscription);
  if (order.tenant_id) {
    const current = await store.loadTenant(order.tenant_id);
    // An order may only ever pay for a site owned by the same account.
    if (!current || current.user_id !== order.user_id) {
      throw new PaymentRefused("tenant_not_owned", `order ${order.id} points at tenant ${order.tenant_id}`);
    }
    const others = await store.otherPaidOrderIds(order.tenant_id, order.id);
    let conflict = paidOrderConflict(current, order, incoming, others);
    let kept = current.stripe_subscription_id ?? null;
    // Two webhooks at once both read an empty slot. Only one may write its
    // subscription: a compare-and-set on the value we read decides which.
    if (!conflict && incoming && incoming !== current.stripe_subscription_id && store.claimSubscription) {
      const won = await store.claimSubscription(order.tenant_id, current.stripe_subscription_id ?? null, incoming);
      if (!won) {
        const now2 = await store.loadTenant(order.tenant_id);
        kept = now2?.stripe_subscription_id ?? null;
        conflict = { reason: "active_subscription" };
      }
    }
    // Two trial payments at once: neither has a subscription to compare, so the
    // status is the claim. If another call won, find out whether it was this
    // same order (the success page and the webhook together) or a second trial.
    if (!conflict && !incoming && orderBilling(order) === "trial" && store.claimStatus) {
      const won = await store.claimStatus(order.tenant_id, current.status ?? null, "trial");
      if (!won) {
        if ((await trialRaceWinner(store, order.tenant_id, order.id)) === "same_order") {
          return { applied: "already_paid", flags: [] };
        }
        conflict = { reason: "already_paid" };
      }
    }
    if (conflict) {
      flags.push({
        tenantId: order.tenant_id,
        kind: "duplicate_payment",
        title: FLAG_TITLES.duplicate_payment,
        body: duplicateNote({
          orderId: order.id,
          sessionId: session?.id ?? null,
          incoming,
          others,
          kept,
          trial: order.kind === "trial" || (!incoming && orderBilling(order) === "trial"),
        }),
        dedupeKey: `duplicate-payment:order:${order.id}`,
      });
    } else {
      await store.updateTenant(order.tenant_id, paidTenantPatch(order, session, current, now));
      applied = "tenant_updated";
      // Flag (never block) a paid order that looks like another dealership.
      try {
        const matches = similarPaidTenants(
          { id: order.tenant_id, name: current.name, email: current.email },
          await store.listTenantsForMatch(),
        );
        if (matches.length) {
          flags.push({
            tenantId: order.tenant_id,
            kind: "similar_dealer",
            title: FLAG_TITLES.similar_dealer,
            body: dealerMatchNote({ id: order.tenant_id, name: current.name }, matches),
            dedupeKey: `similar-dealer:order:${order.id}`,
          });
        }
      } catch (err) {
        log.warn("[payments] similar dealership check failed for tenant", order.tenant_id, err);
      }
    }
  }
  await store.markOrderPaid(order.id, {
    stripe_session_id: session?.id,
    stripe_subscription_id: incoming,
  });
  for (const flag of flags) {
    try {
      await store.flagForStaff(flag);
    } catch (err) {
      log.warn("[payments] staff flag failed", flag.dedupeKey, err);
    }
  }
  if (order.tenant_id && applied === "tenant_updated") {
    try {
      await store.seedPaid(order.tenant_id, actor);
    } catch (err) {
      log.warn("[payments] build board seed failed for tenant", order.tenant_id, err);
    }
  }
  return { applied, flags };
}

/** A confirmation that must not be applied (as opposed to a database error). */
export class PaymentRefused extends Error {
  readonly reason: string;
  constructor(reason: string, detail: string) {
    super(`${reason}: ${detail}`);
    this.reason = reason;
  }
}

export type ConfirmDeps = {
  stripeSecret: string | undefined;
  userId: string;
  store: PaymentStore;
  retrieveSession: (id: string) => Promise<CheckoutSessionLike>;
  log: Logger;
  now?: Date;
};

export type ConfirmResult = { ok: boolean; reason?: string };

/** Server side of the account page's "back from checkout" call. */
export async function confirmPaymentFlow(
  deps: ConfirmDeps,
  input: { sessionId?: string; previewOrderId?: number },
): Promise<ConfirmResult> {
  const { store, log } = deps;
  // A real Checkout session always wins over the preview shortcut.
  if (input.previewOrderId && !input.sessionId) {
    // Preview shortcut: only when this deployment has no Stripe key at all.
    if (deps.stripeSecret) {
      log.warn("[payments] preview confirmation refused: a Stripe key is configured", input.previewOrderId);
      return { ok: false, reason: "preview_disabled" };
    }
    const order = await store.loadOrder(Number(input.previewOrderId));
    if (!order || order.user_id !== deps.userId) return { ok: false, reason: "order_not_found" };
    if (order.status !== "pending" && order.status !== "paid") return { ok: false, reason: "order_not_pending" };
    try {
      await applyPaidOrder(store, order, null, "preview", log, deps.now);
    } catch (err) {
      if (err instanceof PaymentRefused) return { ok: false, reason: err.reason };
      throw err;
    }
    return { ok: true };
  }
  if (!input.sessionId) return { ok: false, reason: "no_session" };
  if (!deps.stripeSecret) return { ok: false, reason: "stripe_not_configured" };
  const session = await deps.retrieveSession(input.sessionId);
  const orderId = Number(session.metadata?.order_id);
  const order = Number.isInteger(orderId) && orderId > 0 ? await store.loadOrder(orderId) : null;
  const check = verifyPaidSession(session, order, { userId: deps.userId });
  if (!check.ok) {
    log.warn("[payments] checkout session not accepted:", check.reason, session.id);
    return { ok: false, reason: check.reason };
  }
  try {
    await applyPaidOrder(store, order as OrderRow, session, "checkout", log, deps.now);
  } catch (err) {
    if (err instanceof PaymentRefused) {
      log.warn("[payments] checkout session not accepted:", err.message);
      return { ok: false, reason: err.reason };
    }
    throw err;
  }
  return { ok: true };
}

/** A paid balance link (Resume order) as a staff note, or null for any other session. */
export function balancePaidFlag(session: CheckoutSessionLike): StaffFlag | null {
  if (session.metadata?.kind !== "balance") return null;
  const tenantId = Number(session.metadata?.tenant_id);
  if (!Number.isInteger(tenantId) || tenantId <= 0) return null;
  const pounds = (session.amount_total ?? 0) / 100;
  const amount = `£${pounds.toLocaleString("en-GB", { minimumFractionDigits: pounds % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  return {
    tenantId,
    kind: "balance_paid",
    title: "Balance paid",
    body: `${amount} paid on the balance payment link (Stripe ${session.id}). Nothing else changed on the file.`,
    dedupeKey: `balance-paid:${session.id}`,
  };
}

export type WebhookEvent = {
  id?: string;
  type: string;
  livemode?: boolean;
  data: { object: Record<string, unknown> };
};

export type WebhookDeps = {
  liveOnly?: boolean;
  stripeSecret: string | undefined;
  webhookSecret: string | undefined;
  /** null when SUPABASE_SERVICE_ROLE_KEY is missing. */
  store: PaymentStore | null;
  constructEvent: (raw: string, signature: string, secret: string) => WebhookEvent;
  log: Logger;
  now?: Date;
  /**
   * Runs after a paid session is applied (also when the return URL got there
   * first), e.g. the thank-you email. Its failures are logged and never turn
   * the webhook answer into an error; it must dedupe its own side effects.
   */
  onPaid?: (order: OrderRow, session: CheckoutSessionLike, event: WebhookEvent) => Promise<void>;
  /** Failed and recovered monthly payments (invoice.* events). Without it they are ignored. */
  invoices?: Omit<InvoiceDeps, "log" | "now" | "flagForStaff">;
  /** Paid setup difference for an account type change (metadata kind plan_change). */
  planChange?: (session: CheckoutSessionLike) => Promise<WebhookResult>;
  /** customer.subscription.updated: lands a booked plan change when its schedule fires. */
  planSchedule?: (subscriptionId: string) => Promise<WebhookResult>;
  /** Standard orders never use the plan-change cancellation handler. */
  orderClosed?: (session: CheckoutSessionLike, outcome: "expired" | "failed") => Promise<WebhookResult>;
  planChangeExpired?: (session: CheckoutSessionLike) => Promise<WebhookResult>;
};

export type WebhookResult = { status: number; body: string };

/**
 * Stripe retries any non-2xx answer, so anything that could succeed later
 * (missing config, a failed database write) must be a 5xx, never a quiet 200.
 * Bad signatures stay 400.
 */
export async function handleStripeWebhook(
  deps: WebhookDeps,
  raw: string,
  signature: string,
): Promise<WebhookResult> {
  const { log } = deps;
  if (!deps.stripeSecret) {
    log.error("[stripe-webhook] STRIPE_SECRET_KEY is not configured; answering 500 so Stripe retries");
    return { status: 500, body: "stripe not configured" };
  }
  if (!deps.webhookSecret?.trim()) {
    log.error("[stripe-webhook] STRIPE_WEBHOOK_SECRET is not configured; answering 500 so Stripe retries");
    return { status: 500, body: "webhook secret not configured" };
  }
  let event: WebhookEvent;
  try {
    event = deps.constructEvent(raw, signature, deps.webhookSecret);
  } catch {
    return { status: 400, body: "bad signature" };
  }

  // Verify the signed event before deciding whether it belongs on this database.
  // A misrouted event must never trigger an order, an email or a subscription update.
  const keyMode = /^(?:sk|rk)_(live|test)_/.exec(deps.stripeSecret)?.[1];
  if ((deps.liveOnly && (event.livemode !== true || keyMode !== "live")) ||
      (keyMode && event.livemode !== (keyMode === "live"))) {
    log.error("[stripe-webhook] Stripe mode mismatch. Check deployment and endpoint configuration.");
    return { status: 400, body: "Stripe mode mismatch" };
  }

  const closeEvent = event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed";
  const checkout = event.data.object as unknown as CheckoutSessionLike;
  const closePlan = closeEvent && checkout.metadata?.kind === "plan_change";
  const closeOrder = closeEvent && !!checkout.metadata?.order_id &&
    ["trial", "subscription", "convert"].includes(checkout.metadata?.kind ?? "");
  const handled =
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded" ||
    event.type === "customer.subscription.deleted" ||
    (event.type === "customer.subscription.updated" && !!deps.planSchedule) ||
    (closePlan && !!deps.planChangeExpired) ||
    closeOrder ||
    isInvoiceEvent(event.type);
  if (!handled) return { status: 200, body: "ignored" };

  const store = deps.store;
  if (!store) {
    log.error(
      `[stripe-webhook] SUPABASE_SERVICE_ROLE_KEY is not configured; cannot record ${event.type} ${event.id ?? ""}; answering 500 so Stripe retries`,
    );
    return { status: 500, body: "database not configured" };
  }

  try {
    if (isInvoiceEvent(event.type)) {
      if (!deps.invoices) {
        log.warn(`[stripe-webhook] ${event.type} received but invoice handling is not wired; ignored`);
        return { status: 200, body: "ignored" };
      }
      return await handleInvoiceEvent(
        { ...deps.invoices, flagForStaff: (f) => store.flagForStaff(f), log, now: deps.now },
        event.type,
        event.data.object as unknown as InvoiceLike,
      );
    }
    if (closePlan && deps.planChangeExpired) return await deps.planChangeExpired(checkout);
    if (closeOrder) {
      if (!deps.orderClosed) return { status: 500, body: "order closure not configured" };
      return await deps.orderClosed(checkout, event.type === "checkout.session.expired" ? "expired" : "failed");
    }
    if (event.type === "customer.subscription.updated") {
      const id = (event.data.object as { id?: string }).id;
      return id && deps.planSchedule ? await deps.planSchedule(id) : { status: 200, body: "ignored" };
    }
    if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object as { id?: string };
      if (sub.id) await store.cancelBySubscription(sub.id);
      return { status: 200, body: "ok" };
    }

    const session = event.data.object as unknown as CheckoutSessionLike;
    if (session.payment_status !== "paid") {
      // Delayed payment methods complete first and pay later; the
      // async_payment_succeeded event will carry the paid session.
      return { status: 200, body: "not paid yet" };
    }
    // A balance link staff sent from Resume order: no order row, nothing to
    // apply. Note it on the file so staff see it, and answer 200 so Stripe stops.
    // Setup difference for an account type change: no order row either.
    if (session.metadata?.kind === "plan_change") {
      if (!deps.planChange) {
        log.error("[stripe-webhook] plan change paid but not wired; answering 500 so Stripe retries", session.id);
        return { status: 500, body: "plan change not wired" };
      }
      return await deps.planChange(session);
    }
    const balance = balancePaidFlag(session);
    if (balance) {
      await store.flagForStaff(balance);
      return { status: 200, body: "balance payment noted" };
    }
    const orderId = Number(session.metadata?.order_id);
    const order = Number.isInteger(orderId) && orderId > 0 ? await store.loadOrder(orderId) : null;
    const check = verifyPaidSession(session, order);
    if (!check.ok) {
      // A replay of the original session after a refund is already resolved.
      if (check.reason === "order_closed" && order?.status === "refunded" && order.stripe_session_id === session.id) {
        return { status: 200, body: "already refunded" };
      }
      log.error("[stripe-webhook] paid session not applied:", check.reason, session.id, "order", orderId || "none");
      return { status: 422, body: `not applied: ${check.reason}` };
    }
    const applied = await applyPaidOrder(store, order as OrderRow, session, "stripe", log, deps.now);
    // No thank-you for a duplicate payment: staff were flagged instead.
    const duplicate = applied.flags.some((f) => f.kind === "duplicate_payment");
    if (deps.onPaid && !duplicate) {
      try {
        await deps.onPaid(order as OrderRow, session, event);
      } catch (err) {
        log.warn("[stripe-webhook] after-payment step failed (payment still applied):", err);
      }
    }
    return { status: 200, body: "ok" };
  } catch (err) {
    if (err instanceof PaymentRefused) {
      log.error("[stripe-webhook] paid session not applied:", err.message);
      return { status: 422, body: `not applied: ${err.reason}` };
    }
    log.error("[stripe-webhook] database write failed for", event.type, event.id ?? "", err);
    return { status: 500, body: "database write failed" };
  }
}

/**
 * Supabase-backed store. `sb` should be the service-role client; the caller's
 * own client only works until the entitlement guard migration is applied.
 */
type QueryResult = { data: unknown; error: { message: string; code?: string } | null };
type Filter = PromiseLike<QueryResult> & {
  eq: (col: string, v: unknown) => Filter;
  neq: (col: string, v: unknown) => Filter;
  is: (col: string, v: null) => Filter;
  gte: (col: string, v: unknown) => Filter;
  limit: (n: number) => Filter;
  select: (cols: string) => Filter;
  maybeSingle: () => PromiseLike<QueryResult>;
};
// Minimal structural type so this file needs no supabase-js import.
export type SupabaseLike = {
  from: (table: string) => {
    select: (cols: string) => Filter;
    update: (patch: Record<string, unknown>) => {
      eq: (col: string, v: unknown) => Filter;
    };
    insert: (row: Record<string, unknown>) => PromiseLike<QueryResult>;
  };
};

export type StaffAlert = (flag: StaffFlag) => Promise<void>;

/** Titles of the flags the office list shows as badges. */
export const FLAG_TITLES = {
  duplicate_payment: DUPLICATE_FLAG_TITLE,
  similar_dealer: "Paid order looks like an existing dealership",
} as const;

export type BoardFlags = { duplicate: boolean; lookalike: boolean; paymentFailed?: boolean };

/** Timeline titles the office list reads for the failed payment badge. */
export const PAYMENT_FLAG_TITLES = [PAYMENT_FAILED_TITLE, PAYMENT_RECOVERED_TITLE] as const;
export type FlagKind = keyof typeof FLAG_TITLES;

/** Timeline title when an owner marks a flag as dealt with. Clears its badge. */
export const FLAG_HANDLED_TITLE = "Flag marked handled";

/** The tag a handled mark carries, so the board knows which flag it clears. */
export function handledTag(kind: FlagKind) {
  return `[handled:${kind}]`;
}

/**
 * Office list badges from the internal flag events, per site. Works with
 * EMAIL_MODE off. A flag clears once an owner marks it handled, and shows
 * again if a newer flag of the same kind comes in after that.
 */
export function boardFlags(
  events: { tenant_id: number; title: string | null; body?: string | null; created_at?: string | null }[],
): Record<number, BoardFlags> {
  const out: Record<number, BoardFlags> = {};
  const ordered = [...events].sort((a, b) => Date.parse(a.created_at ?? "") - Date.parse(b.created_at ?? "") || 0);
  for (const e of ordered) {
    const dup = e.title === FLAG_TITLES.duplicate_payment;
    const look = e.title === FLAG_TITLES.similar_dealer;
    const handled = e.title === FLAG_HANDLED_TITLE;
    const failed = e.title === PAYMENT_FAILED_TITLE;
    const recovered = e.title === PAYMENT_RECOVERED_TITLE;
    if (!dup && !look && !handled && !failed && !recovered) continue;
    const f = (out[e.tenant_id] ??= { duplicate: false, lookalike: false });
    if (failed) f.paymentFailed = true;
    if (recovered) f.paymentFailed = false;
    if (dup) f.duplicate = true;
    if (look) f.lookalike = true;
    if (handled && (e.body ?? "").includes(handledTag("duplicate_payment"))) f.duplicate = false;
    if (handled && (e.body ?? "").includes(handledTag("similar_dealer"))) f.lookalike = false;
  }
  return out;
}

/** The internal note when an owner marks a flag handled. */
export function handledNote(d: { kind: FlagKind; by: string; how: "refunded" | "checked"; stripe?: string | null }): string {
  const what = d.kind === "duplicate_payment" ? "Duplicate payment" : "Look-alike dealership flag";
  const how = d.how === "refunded" ? "the duplicate was refunded in Stripe" : "checked, nothing else to do";
  return [`${what} marked handled by ${d.by}: ${how}.`, d.stripe ?? "", handledTag(d.kind)].filter(Boolean).join(" ");
}

/**
 * After a lost trial claim: was the winner this same order or another one?
 * The winner marks its order paid moments after claiming, so look a few times.
 * If it cannot be told, treat it as a second trial so staff check it.
 */
export async function trialRaceWinner(
  store: Pick<PaymentStore, "otherPaidOrderIds">,
  tenantId: number,
  orderId: number,
  opts: { tries?: number; waitMs?: number } = {},
): Promise<"same_order" | "other_order"> {
  const tries = opts.tries ?? 6;
  for (let i = 0; i < tries; i++) {
    // 0 is never an order id, so this lists every paid order on the site, this one included.
    const paid = await store.otherPaidOrderIds(tenantId, 0);
    if (paid.includes(orderId)) return "same_order";
    if (paid.length) return "other_order";
    if (i < tries - 1) await new Promise((r) => setTimeout(r, opts.waitMs ?? 400));
  }
  return "other_order";
}

/** email_log rows that hold a staff note claim, not an email. Never list them as sent emails. */
export const STAFF_NOTE_KIND = "staff_note";
export const STAFF_NOTE_RECIPIENT = "(staff note, not an email)";

/** Only real emails from email_log, for any list of what was sent. */
export function sentEmailRows<T extends { kind?: string | null }>(rows: T[]): T[] {
  return rows.filter((r) => r.kind !== STAFF_NOTE_KIND);
}

/**
 * Claim the right to write a staff note for this flag. Uses email_log's
 * unique dedupe_key (no new SQL). If email_log is not there, falls back to
 * checking the timeline for the same note, which covers retries.
 */
export async function claimStaffNote(sb: SupabaseLike, flag: StaffFlag): Promise<"claimed" | "duplicate"> {
  try {
    const r = await sb.from("email_log").insert({
      dedupe_key: `note:${flag.dedupeKey}`,
      tenant_id: flag.tenantId,
      kind: STAFF_NOTE_KIND,
      mode: "team",
      recipient: STAFF_NOTE_RECIPIENT,
      subject: `Staff note: ${flag.title}`,
      status: "sent",
    });
    if (!r.error) return "claimed";
    if (r.error.code === "23505") return "duplicate";
  } catch {
    /* fall through */
  }
  try {
    const r = await sb
      .from("build_events")
      .select("id")
      .eq("tenant_id", flag.tenantId)
      .eq("title", flag.title)
      .eq("body", flag.body)
      .limit(1);
    const rows = (r.data as unknown[] | null) ?? [];
    if (!r.error && rows.length) return "duplicate";
  } catch {
    /* write the note */
  }
  return "claimed";
}

export function supabasePaymentStore(
  sb: SupabaseLike,
  seed: (tenantId: number, actor: string) => Promise<void>,
  /** Optional team email for staff flags (gated by EMAIL_MODE by the caller). */
  alert?: StaffAlert,
): PaymentStore {
  const must = (r: QueryResult, what: string) => {
    if (r.error) throw new Error(`${what}: ${r.error.message}`);
    return r.data;
  };
  return {
    async loadOrder(id) {
      const r = await sb
        .from("orders")
        .select("id, user_id, tenant_id, plan, amount_pence, status, kind, site_count, stripe_session_id")
        .eq("id", id)
        .maybeSingle();
      return (must(r, "load order") as OrderRow | null) ?? null;
    },
    async loadTenant(id) {
      const full = await sb
        .from("tenants")
        .select("user_id, status, trial_ends_at, stripe_subscription_id, name, email")
        .eq("id", id)
        .maybeSingle();
      if (!full.error) return (full.data as TenantRow | null) ?? null;
      // Older schema without the billing columns.
      const r = await sb.from("tenants").select("user_id, status, trial_ends_at").eq("id", id).maybeSingle();
      return (must(r, "load tenant") as TenantRow | null) ?? null;
    },
    async updateTenant(id, patch) {
      must(await sb.from("tenants").update(patch).eq("id", id), "update tenant");
    },
    async markOrderPaid(id, fields) {
      const patch: Record<string, unknown> = { status: "paid" };
      if (fields.stripe_session_id) patch.stripe_session_id = fields.stripe_session_id;
      if (fields.stripe_subscription_id) patch.stripe_subscription_id = fields.stripe_subscription_id;
      const saved = must(await sb.from("orders").update(patch).eq("id", id).eq("status", "pending").select("id"), "mark order paid");
      if (!Array.isArray(saved) || !saved.length) {
        const latest = must(await sb.from("orders").select("status,stripe_session_id").eq("id", id).maybeSingle(), "check order receipt") as OrderRow | null;
        if (latest?.status !== "paid" || (fields.stripe_session_id && fields.stripe_session_id !== latest.stripe_session_id)) {
          throw new Error("Order changed during payment confirmation");
        }
      }
    },
    async cancelBySubscription(subscriptionId) {
      must(
        await sb.from("tenants").update({ status: "cancelled" }).eq("stripe_subscription_id", subscriptionId).neq("status", "refunded"),
        "cancel tenant",
      );
    },
    async claimSubscription(tenantId, expected, incoming) {
      const base = sb.from("tenants").update({ stripe_subscription_id: incoming }).eq("id", tenantId);
      const guarded = expected === null ? base.is("stripe_subscription_id", null) : base.eq("stripe_subscription_id", expected);
      const r = await guarded.select("id");
      const rows = (must(r, "claim subscription") as Array<{ id: number }> | null) ?? [];
      return rows.length > 0;
    },
    async claimStatus(tenantId, expected, next) {
      const base = sb.from("tenants").update({ status: next }).eq("id", tenantId);
      const guarded = expected === null ? base.is("status", null) : base.eq("status", expected);
      const r = await guarded.select("id");
      const rows = (must(r, "claim status") as Array<{ id: number }> | null) ?? [];
      return rows.length > 0;
    },
    async otherPaidOrderIds(tenantId, exceptOrderId) {
      const r = await sb.from("orders").select("id").eq("tenant_id", tenantId).eq("status", "paid").neq("id", exceptOrderId);
      const rows = (must(r, "load paid orders") as Array<{ id: number }> | null) ?? [];
      return rows.map((o) => o.id);
    },
    async listTenantsForMatch() {
      const r = await sb.from("tenants").select("id, name, email, status");
      return (must(r, "list tenants") as MatchTenant[] | null) ?? [];
    },
    async flagForStaff(flag) {
      // One note per flag, even when the success page and the webhook handle
      // the same payment at once: email_log's unique key is the claim.
      if ((await claimStaffNote(sb, flag)) === "duplicate") return;
      // Internal note on the file (office Notes) and the staff timeline.
      try {
        await sb.from("notes").insert({
          tenant_id: flag.tenantId,
          author_email: "stripe",
          visibility: "internal",
          body: `${flag.title}. ${flag.body}`,
        });
      } catch {
        /* best effort */
      }
      try {
        await sb.from("build_events").insert({
          tenant_id: flag.tenantId,
          kind: "note",
          title: flag.title,
          body: flag.body,
          visibility: "internal",
          actor_email: "stripe",
        });
      } catch {
        /* best effort */
      }
      if (alert) {
        try {
          await alert(flag);
        } catch {
          /* best effort */
        }
      }
    },
    seedPaid: seed,
  };
}

// One conditional write. A retry, stale session, or payment that won the race
// cannot downgrade an order. A later verified payment can still take precedence.
export async function closeUnpaidOrder(
  sb: SupabaseLike,
  session: CheckoutSessionLike,
  outcome: "expired" | "failed",
): Promise<WebhookResult> {
  const id = Number(session.metadata?.order_id);
  const tenant = Number(session.metadata?.tenant_id);
  if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(tenant) || tenant < 1 ||
      !session.id || session.payment_status !== "unpaid") {
    return { status: 200, body: "ignored" };
  }
  const { data, error } = await sb.from("orders")
    .update({ status: outcome })
    .eq("id", id)
    .eq("tenant_id", tenant)
    .eq("stripe_session_id", session.id)
    .eq("status", "pending")
    .select("id");
  if (error) throw new Error("Could not record Checkout outcome");
  return { status: 200, body: Array.isArray(data) && data.length ? outcome : "unchanged" };
}
