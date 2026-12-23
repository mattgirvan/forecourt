import { createServerFn } from "@tanstack/react-start";
import { verifiedUser, sbAdmin } from "@/lib/server/staff-actor";

export const acceptPilot = createServerFn({ method: "POST" })
  .validator((d: { token: string; tenantId: number; confirmed: boolean }) => d)
  .handler(async ({ data }) => {
    if (!Number.isSafeInteger(data.tenantId) || data.tenantId <= 0 || data.confirmed !== true) {
      throw new Error("Confirm that your team can use the desk first.");
    }
    const { user } = await verifiedUser(data.token);
    const admin = sbAdmin();
    if (!admin) throw new Error("We could not confirm your trial. Contact Forecourt support.");
    const result = await admin.rpc("start_site_trial", { p_tenant: data.tenantId, p_owner: user.id });
    if (result.error || typeof result.data !== "string" || !Number.isFinite(Date.parse(result.data))) {
      throw new Error("Trial start could not be confirmed. Refresh your account or contact Forecourt support.");
    }
    return { endsAt: result.data };
  });
