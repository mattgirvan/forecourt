import { createFileRoute } from "@tanstack/react-router";
import { env } from "@/lib/env.server";
import { cronAuthorised } from "@/lib/server/migration-cron";
import { sbAdmin, stripeSecret } from "@/lib/server/staff-actor";
import { dailyReview } from "@/lib/server/billing-review";

async function run(request: Request) {
  const reply = (status: number, result: string) => Response.json({ result }, {
    status, headers: { "Cache-Control": "no-store" },
  });
  if (!cronAuthorised(request.headers.get("authorization"), env("CRON_SECRET"))) return reply(401, "Unauthorised");
  if (env("DAILY_BILLING_ENABLED") !== "true") return reply(200, "Disabled");
  try {
    const end = Date.now() + 35000;
    const sb = sbAdmin();
    const secret = stripeSecret();
    if (!sb || !secret) return reply(503, "Configuration missing");
    const limit = 500;
    const [files, orders, changes] = await Promise.all([
      sb.from("tenants").select("id,status,stage,billing,stripe_subscription_id,archived_at,cancelled_at", { count: "exact" }).order("id").limit(limit),
      sb.from("orders").select("id,tenant_id,stripe_session_id", { count: "exact" }).eq("status", "pending").order("id").limit(limit),
      sb.from("plan_changes").select("id,tenant_id,checkout_session_id,started_from", { count: "exact" }).eq("status", "pending_payment").order("id").limit(limit),
    ]);
    if (!files.data || !orders.data || !changes.data) return reply(503, "Source unavailable");
    const limited = [files, orders, changes].some(r => r.count !== r.data?.length);
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { timeout: 5000, maxNetworkRetries: 0 });
    const report = await dailyReview(files.data, [
      ...orders.data.map(o => ({ kind: "Order" as const, id: o.id, tenant_id: o.tenant_id, session: o.stripe_session_id })),
      ...changes.data.map(c => ({ kind: "Plan change" as const, id: c.id, tenant_id: c.tenant_id, session: c.checkout_session_id, office: c.started_from === "office" })),
    ], {
      subscription: id => stripe.subscriptions.retrieve(id),
      checkout: id => stripe.checkout.sessions.retrieve(id),
    }, limited, () => Date.now() >= end);
    const { error } = await sb.from("daily_billing").upsert({ singleton: true, checked_at: new Date().toISOString(), report });
    if (error) return reply(503, "Report unavailable");
    return report.incomplete ? reply(503, "Partial report") : reply(200, "Checked");
  } catch {
    return reply(503, "Check failed");
  }
}

export const Route = createFileRoute("/api/cron/billing")({
  server: { handlers: { GET: ({ request }) => run(request) } },
});
