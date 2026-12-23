import { dedupe, recordFunnelEvent } from "@/lib/server/funnel-events";
import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env.server";
import { SUPABASE_URL, usesForecourtDatabase } from "@/lib/control-plane";
import { seedPaidOrder } from "@/lib/server/build";
import { sendPaymentFailedEmail, sendStaffAlert, sendThankYouEmail } from "@/lib/server/journey-email";
import {
  closeUnpaidOrder,
  handleStripeWebhook,
  supabasePaymentStore,
  type SupabaseLike,
  type WebhookEvent,
} from "@/lib/server/payments";
import { supabaseIssueStore, type IssueDb } from "@/lib/server/payment-issues";

function service() {
  const key = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("GROK_SUPABASE_SERVICE_ROLE_KEY");
  if (!key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function stripeSecret() {
  return env("GROK_STRIPE_SECRET_KEY") ?? env("STRIPE_SECRET_KEY");
}

export const Route = createFileRoute("/api/stripe/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = stripeSecret();
        const sb = service();
        const Stripe = secret ? (await import("stripe")).default : null;
        const stripe = Stripe && secret ? new Stripe(secret) : null;
        const raw = await request.text();
        // Rules (and status codes) live in handleStripeWebhook: missing config
        // or a failed write is a 5xx so Stripe retries; a bad signature is 400.
        const result = await handleStripeWebhook(
          {
            stripeSecret: secret,
            liveOnly: usesForecourtDatabase || env("VERCEL_ENV") === "production",
            webhookSecret: env("STRIPE_WEBHOOK_SECRET") ?? env("GROK_STRIPE_WEBHOOK_SECRET"),
            store: sb
              ? supabasePaymentStore(sb as unknown as SupabaseLike, (tenantId, actor) =>
                  seedPaidOrder(sb, tenantId, actor),
                  async (flag) => void (await sendStaffAlert(flag)),
                )
              : null,
            constructEvent: (body, sig, hookSecret) => {
              if (!stripe) throw new Error("stripe not configured");
              return stripe.webhooks.constructEvent(body, sig, hookSecret) as unknown as WebhookEvent;
            },
            log: console,
            // Account type change: setup difference paid, turn the new plan on.
            planChange: sb
              ? async (session) => {
                  const { completePaidPlanChange, planChangeDeps } = await import("@/lib/server/plan-change-server");
                  return completePaidPlanChange(sb, session as never, planChangeDeps(stripe));
                }
              : undefined,
            orderClosed: sb
              ? (session, outcome) => closeUnpaidOrder(sb as unknown as SupabaseLike, session, outcome)
              : undefined,
            // Plan change Checkout expired or failed: cancel the request.
            planChangeExpired: sb
              ? async (session) => {
                  const { expirePlanChange } = await import("@/lib/server/plan-change-server");
                  return expirePlanChange(sb, session as never);
                }
              : undefined,
            // Booked plan change (price drop or equal swap) landing when its schedule fires.
            planSchedule: sb
              ? async (subscriptionId) => {
                  const { finishForSubscription } = await import("@/lib/server/plan-change-schedule");
                  return finishForSubscription(sb, subscriptionId);
                }
              : undefined,
            // Failed and recovered monthly payments (invoice.* events).
            invoices: sb
              ? {
                  issues: supabaseIssueStore(sb as unknown as IssueDb),
                  notifyCustomer: async (tenantId, f) => {
                    await sendPaymentFailedEmail({ tenantId, invoiceId: f.invoiceId, nextRetryAt: f.nextRetryAt, stripeLivemode: null });
                  },
                }
              : undefined,
            // Thank-you email. Gated by EMAIL_MODE (unset = off) and deduped
            // in email_log, so Stripe retries never send it twice.
            onPaid: async (order, session, event) => {
              // Funnel: checkout paid. Runs on retries too (already paid), and
              // the dedupe key on the Stripe session id keeps it to one row.
              // recordFunnelEvent never throws.
              await recordFunnelEvent({
                event: "checkout_done",
                tenantId: order.tenant_id ?? null,
                userId: order.user_id ?? null,
                metadata: { plan: order.plan, kind: order.kind ?? undefined, mode: session.mode ?? undefined },
                dedupeKey: dedupe.checkoutDone(session.id),
              });
              await sendThankYouEmail({
                order,
                stripeLivemode: typeof event.livemode === "boolean" ? event.livemode : null,
                monthlyFrom: session.metadata?.monthly_from,
              });
            },
          },
          raw,
          request.headers.get("stripe-signature") ?? "",
        );
        return new Response(result.body, { status: result.status });
      },
    },
  },
});
