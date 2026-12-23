import { createServerFn } from "@tanstack/react-start";
import { actor, sbAdmin, stripeSecret } from "@/lib/server/staff-actor";
import { reviewBilling } from "@/lib/server/billing-review";

export const checkBilling = createServerFn({ method: "POST" })
  .validator((d: { token: string; tenantId: number }) => d)
  .handler(async ({ data }) => {
    const { team, role } = await actor(data.token);
    if (!team || role !== "owner") throw new Error("Only owners can check billing.");
    const id = data.tenantId;
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid file.");
    const sb = sbAdmin();
    const secret = stripeSecret();
    if (!sb || !secret) throw new Error("Billing checks are unavailable.");
    const limit = 5;
    const [file, orders, changes] = await Promise.all([
      sb.from("tenants").select("id,status,stage,billing,stripe_subscription_id,archived_at,cancelled_at").eq("id", id).single(),
      sb.from("orders").select("id,stripe_session_id").eq("tenant_id", id).eq("status", "pending").order("id", { ascending: false }).limit(limit + 1),
      sb.from("plan_changes").select("id,checkout_session_id,started_from").eq("tenant_id", id).eq("status", "pending_payment").order("id", { ascending: false }).limit(limit + 1),
    ]);
    if (!file.data || !orders.data || !changes.data) throw new Error("Could not read all billing records.");
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { timeout: 8000, maxNetworkRetries: 0 });
    const notes = await reviewBilling(file.data, [
      ...orders.data.slice(0, limit).map(o => ({ kind: "Order" as const, id: o.id, session: o.stripe_session_id })),
      ...changes.data.slice(0, limit).map(c => ({ kind: "Plan change" as const, id: c.id, session: c.checkout_session_id, office: c.started_from === "office" })),
    ], {
      checkout: session => stripe.checkout.sessions.retrieve(session),
      subscription: sub => stripe.subscriptions.retrieve(sub),
    });
    if (orders.data.length > limit || changes.data.length > limit) notes.push("Only the latest five pending records of each type were checked.");
    return { notes, at: new Date().toISOString() };
  });

export const lastBillingReport = createServerFn({ method: "POST" })
  .validator((d: { token: string }) => d)
  .handler(async ({ data }) => {
    const { team, role } = await actor(data.token);
    if (!team || role !== "owner") throw new Error("Only owners can check billing.");
    const sb = sbAdmin();
    if (!sb) throw new Error("Report unavailable");
    const { data: row, error } = await sb.from("daily_billing").select("checked_at, report").eq("singleton", true).maybeSingle();
    if (error) throw new Error("Report unavailable");
    return row ? { at: String(row.checked_at), report: row.report as import("./billing-review").DailyReport } : null;
  });
