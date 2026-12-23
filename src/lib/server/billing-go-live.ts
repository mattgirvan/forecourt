import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env.server";
import { monthlyStartedEvent } from "@/lib/account-events";
import { gbpPence, monthTotalPence, normalizePlan } from "@/lib/catalog";
import {
  tenantEnded,
  goLiveConfirmText,
  monthlyStartMessage,
  previewMonthlyStart,
  startMonthlyAtGoLive,
  type GoLiveBillingPreview,
  type MonthlyStartResult,
} from "@/lib/server/billing-start";

function stripeSecret() {
  return env("GROK_STRIPE_SECRET_KEY") ?? env("STRIPE_SECRET_KEY");
}

/**
 * Start a site's monthly plan because it has gone live. Never throws: going
 * live must not fail because Stripe did. The outcome is written to the
 * internal timeline so staff can see it.
 */
export async function startMonthlyForTenant(
  sb: SupabaseClient,
  tenantId: number,
  actorEmail: string,
  opts: { priorStatus?: string | null } = {},
): Promise<{ result: MonthlyStartResult; message: string }> {
  let result: MonthlyStartResult;
  try {
    const { data: t, error } = await sb
      .from("tenants")
      .select("stripe_subscription_id, billing, status, stage, archived_at, cancelled_at")
      .eq("id", tenantId)
      .maybeSingle();
    // Callers pass the status from before they marked the site live.
    const tenantStatus = opts.priorStatus !== undefined ? opts.priorStatus : ((t?.status as string | null) ?? null);
    // Group and Franchise: line the site count up before the trial ends, so the
    // first bill is right (Group minimum 2). No tenant_sites rows: nothing runs.
    if (error || !t || t.archived_at || t.cancelled_at || t.status !== "live" || t.stage !== "live" || tenantEnded(tenantStatus)) {
      throw new Error("Live package could not be verified");
    }
    const beforeStart = async () => {
      if (t.billing !== "subscription") throw new Error("Subscription does not match the package");
      const { trueUpSiteBilling } = await import("@/lib/server/site-billing-server");
      const check = await trueUpSiteBilling(sb, tenantId, actorEmail, { expectedSubscription: t.stripe_subscription_id });
      if (check.result && !check.result.changed && check.result.reason !== "already_in_step") {
        throw new Error("Site quantities could not be confirmed");
      }
      const { data: current, error: stale } = await sb.from("tenants").select("id")
        .eq("id", tenantId).eq("status", "live").eq("stage", "live").eq("billing", "subscription")
        .eq("stripe_subscription_id", t.stripe_subscription_id).is("cancelled_at", null).is("archived_at", null).maybeSingle();
      if (stale || !current) throw new Error("Package changed during billing check");
    };
    const secret = stripeSecret();
    const Stripe = secret ? (await import("stripe")).default : null;
    const stripe = Stripe && secret ? new Stripe(secret) : null;
    result = await startMonthlyAtGoLive(
      {
        subscriptions: stripe
          ? {
              retrieve: (id) => stripe.subscriptions.retrieve(id),
              update: (id, params, options) => stripe.subscriptions.update(id, params, options),
            }
          : null,
        log: console,
      },
      (t?.stripe_subscription_id as string | null | undefined) ?? null,
      { tenantStatus, tenantId, beforeStart },
    );
  } catch (err) {
    console.error("[billing] go live billing check failed for tenant", tenantId, err);
    result = { started: false, reason: "stripe_error", detail: err instanceof Error ? err.message : String(err) };
  }
  const message = monthlyStartMessage(result);
  if (result.started) {
    let totalPence: number | null = null;
    try {
      const { data: tt } = await sb.from("tenants").select("plan, site_count, sites").eq("id", tenantId).maybeSingle();
      const plan = normalizePlan((tt?.plan as string) ?? "site");
      if (plan === "group" || plan === "franchise") {
        const { siteBreakdown, parseBillingSites } = await import("@/lib/site-billing");
        const { data: rows } = await sb.from("tenant_sites").select("code, name, status").eq("tenant_id", tenantId);
        totalPence = siteBreakdown(plan, rows?.length ? (rows as never) : parseBillingSites(tt?.sites)).total;
      } else totalPence = monthTotalPence(plan, (tt?.site_count as number | null) ?? 1);
    } catch {
      totalPence = null;
    }
    try {
      const { sendAccountEventEmail } = await import("@/lib/server/journey-email");
      await sendAccountEventEmail({ tenantId, ...monthlyStartedEvent({ tenantId, subscriptionId: result.subscriptionId, totalPence }) });
    } catch {
      console.error("[billing] monthly start email failed for tenant", tenantId);
    }
  }
  try {
    await sb.from("build_events").insert({
      tenant_id: tenantId,
      kind: "note",
      stage: "live",
      title: result.started
        ? "Monthly billing started"
        : result.reason === "payment_failed"
          ? "Monthly billing payment failed"
          : "Monthly billing not started",
      body: message,
      visibility: "internal",
      actor_email: actorEmail,
    });
  } catch {
    /* timeline note is best effort */
  }
  return { result, message };
}

/**
 * What staff should be asked before marking a site Live. Read only: it checks
 * the Stripe subscription (trialing means going live starts the monthly plan)
 * and never changes anything.
 */
export async function goLiveConfirmForTenant(
  sb: SupabaseClient,
  tenantId: number,
): Promise<{ text: string; preview: GoLiveBillingPreview }> {
  let preview: GoLiveBillingPreview = { kind: "unknown" };
  let monthlyLabel: string | null = null;
  try {
    const { data: t, error } = await sb
      .from("tenants")
      .select("stripe_subscription_id, plan, site_count, status")
      .eq("id", tenantId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (t?.plan) monthlyLabel = gbpPence(monthTotalPence(normalizePlan(t.plan as string), (t.site_count as number | null) ?? 1));
    const secret = stripeSecret();
    const Stripe = secret ? (await import("stripe")).default : null;
    const stripe = Stripe && secret ? new Stripe(secret) : null;
    preview = await previewMonthlyStart(
      { subscriptions: stripe ? { retrieve: (id) => stripe.subscriptions.retrieve(id) } : null, log: console },
      (t?.stripe_subscription_id as string | null | undefined) ?? null,
      { tenantStatus: (t?.status as string | null | undefined) ?? null },
    );
  } catch (err) {
    console.warn("[billing] go live confirm check failed for tenant", tenantId, err);
    preview = { kind: "unknown" };
  }
  return { text: goLiveConfirmText(preview, monthlyLabel), preview };
}
