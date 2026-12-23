import { subscriptionSetToCancel, tenantEnded, type SubscriptionLike } from "./billing-start";
import { keepOnExpiry } from "./plan-change-mark-paid";

type Metadata = Record<string, string> | null;
type Session = { status: string | null; payment_status: string; metadata: Metadata };
type File = { id: number; status: string; stage: string | null; billing: string | null;
  stripe_subscription_id: string | null; archived_at: string | null; cancelled_at: string | null };
type Pending = { kind: "Order" | "Plan change"; id: number; session: string | null; office?: boolean };
type Reader = {
  checkout: (id: string) => Promise<Session>;
  subscription: (id: string) => Promise<SubscriptionLike & { metadata: Metadata }>;
};

async function subscriptionNote(file: File, read: Reader, ok = (note: string) => note) {
  const ended = tenantEnded(file.status) || !!file.cancelled_at;
  const live = file.stage === "live" || file.status === "live";
  if (!file.stripe_subscription_id) {
    return !ended && file.billing === "subscription" && live
      ? "Live monthly package has no linked subscription. Check Stripe before starting one."
      : ok("No monthly subscription linked.");
  }
  const sub = await read.subscription(file.stripe_subscription_id).catch(() => null);
  if (!sub) return "Subscription lookup failed. Check Stripe before taking action.";
  if (sub.metadata?.tenant_id !== String(file.id)) return "Cannot verify which file owns the subscription. Review in Stripe.";
  if (["canceled", "incomplete_expired"].includes(sub.status)) {
    return ended ? ok("Stripe subscription ended.") : "Stripe subscription ended. Review the package status.";
  }
  if (subscriptionSetToCancel(sub)) return "Cancellation scheduled. Check the final date and invoice in Stripe.";
  if (ended || file.archived_at || file.billing !== "subscription") return "Check for continued billing on this file. Stripe status is " + sub.status + ".";
  if (sub.status === "trialing") return live
    ? "Desk is live but Stripe is still waiting. Check the monthly start date."
    : ok("Stripe is waiting. Confirm the first invoice date before going live.");
  if (sub.status === "active") return live
    ? ok("Subscription active. Check invoices separately for payment.")
    : "Subscription active before go-live. Review the first invoice.";
  return "Stripe status is " + sub.status + ". Check the latest invoice and payment method.";
}

async function checkoutNote(file: File, row: Pending, read: Reader, ok = (note: string) => note) {
  if (!row.session) return "No linked Checkout. Check payment history before issuing a link.";
  const session = await read.checkout(row.session).catch(() => null);
  if (!session) return "Checkout lookup failed. Payment unknown.";
  const meta = session.metadata;
  if (meta?.tenant_id !== String(file.id) || meta[row.kind === "Order" ? "order_id" : "change_id"] !== String(row.id)) {
    return "Checkout references do not match. Check the payment manually.";
  }
  if (session.payment_status === "paid") return "Stripe shows paid but Forecourt is pending. Check the amount and webhook before fulfilment. Do not charge again.";
  if (session.payment_status !== "unpaid") return "Check the payment requirement in Stripe.";
  if (session.status === "expired") return row.kind === "Plan change" && (row.office || keepOnExpiry(meta))
    ? "Office link expired. The request stays pending for a replacement link."
    : "Checkout expired unpaid. Check for a newer payment before closing this record.";
  if (session.status === "open") return ok("Checkout open. Awaiting payment.");
  return "Payment unconfirmed. Check for a delayed payment before retrying.";
}

export async function reviewBilling(file: File, pending: Pending[], read: Reader) {
  return Promise.all([
    subscriptionNote(file, read),
    ...pending.map(async row => row.kind + " #" + row.id + " · " + await checkoutNote(file, row, read)),
  ]);
}

export type DailyReport = {
  checked: number;
  total: number;
  failures: number;
  incomplete: boolean;
  issues: { file: number | null; note: string }[];
};

// Flatten into individual lookups so a busy dealership cannot exhaust the Stripe connection pool.
export async function dailyReview(files: File[], pending: (Pending & { tenant_id: number | null })[],
  reader: Reader, limited = false, outOfTime = () => false): Promise<DailyReport> {
  const byId = new Map(files.map(f => [f.id, f]));
  const report: DailyReport = { checked: 0, total: files.length + pending.length, failures: 0, incomplete: limited, issues: [] };
  const read: Reader = {
    async checkout(id) {
      try { return await reader.checkout(id); } catch { report.failures++; throw new Error("Lookup failed"); }
    },
    async subscription(id) {
      try { return await reader.subscription(id); } catch { report.failures++; throw new Error("Lookup failed"); }
    },
  };
  let next = 0;
  async function worker() {
    while (next < report.total && !outOfTime()) {
      const i = next++;
      let normal = false;
      const ok = (text: string) => { normal = true; return text; };
      const row = pending[i - files.length];
      const file = files[i] ?? byId.get(row.tenant_id ?? -1);
      const note = !row ? await subscriptionNote(file!, read, ok)
        : row.kind + " #" + row.id + " · " + (file ? await checkoutNote(file, row, read, ok) : "Dealership missing from scan. Review manually.");
      if (!normal) report.issues.push({ file: file?.id ?? null, note });
      report.checked++;
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  report.incomplete ||= report.failures > 0 || report.checked < report.total;
  report.issues.sort((a, b) => (a.file ?? 0) - (b.file ?? 0) || a.note.localeCompare(b.note));
  return report;
}
