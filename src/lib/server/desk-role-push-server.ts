/**
 * Sends an account's role switches to its linked desks after the owner saves
 * them. Reads desk_links with the service role. Until desk-links.sql adds
 * desk_url and desk_key (and a desk has them filled in), nothing is sent and
 * the save still succeeds.
 */
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env.server";
import { SUPABASE_URL } from "@/lib/sb";
import { pushRoleAccess, type DeskPushResult, type DeskTarget } from "@/lib/desk-role-push";
import type { RoleAccess } from "@/lib/role-grid";

export async function pushRoleAccessForTenant(
  tenantId: number,
  access: RoleAccess | null,
): Promise<DeskPushResult & { skipped?: string }> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("GROK_SUPABASE_SERVICE_ROLE_KEY");
  if (!key) return { sent: 0, failed: [], skipped: "not configured" };
  const sb = createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await sb
    .from("desk_links")
    .select("key_id, secret, desk_url, desk_key")
    .eq("tenant_id", tenantId)
    .is("revoked_at", null);
  if (error) return { sent: 0, failed: [], skipped: "desk links not ready" };
  const targets: DeskTarget[] = (data ?? [])
    .filter((r) => r.desk_url && r.desk_key)
    .map((r) => ({
      keyId: r.key_id as string,
      secret: r.secret as string,
      deskUrl: r.desk_url as string,
      deskKey: r.desk_key as string,
    }));
  if (!targets.length) return { sent: 0, failed: [], skipped: "no desk to send to" };
  return pushRoleAccess(targets, access, { fetch });
}
