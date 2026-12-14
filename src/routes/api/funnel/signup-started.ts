import { createFileRoute } from "@tanstack/react-router";
import { sbAdmin } from "@/lib/server/staff-actor";
import { adminEmailLookup, recordFunnelEvent, recordSignupStarted } from "@/lib/server/funnel-events";

/**
 * Funnel: the login page tells us a sign-in code was sent. Always answers 204,
 * so it reveals nothing about the address and never affects sign-in.
 * The server checks with the service role whether this is a first time request.
 */
export const Route = createFileRoute("/api/funnel/signup-started")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const raw = await request.text();
          if (raw.length <= 2000) {
            const body = JSON.parse(raw) as { email?: unknown; anonSessionId?: unknown };
            const admin = sbAdmin();
            if (admin) {
              await recordSignupStarted(
                { lookup: adminEmailLookup(admin), write: recordFunnelEvent },
                { email: body?.email, anonSessionId: body?.anonSessionId },
              );
            }
          }
        } catch {
          /* never an error to the browser */
        }
        return new Response(null, { status: 204 });
      },
    },
  },
});
