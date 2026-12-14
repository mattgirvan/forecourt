/**
 * Forecourt to desk: the account page role switches ("See GP and margins" and
 * the rest), sent to each linked desk so the desk enforces them (desk
 * migration 0009, forecourt_apply_role_access). No I/O here except the
 * injected fetch.
 *
 * Signed like desk events but the other way round: HMAC SHA256 over
 * "timestamp.body" with the desk's own secret from desk_links. The timestamp
 * is in milliseconds so two saves in one second both land, in order; the
 * desk refuses anything older than five minutes or not newer than the last.
 */
import { signDeskBody } from "./desk-events.ts";
import type { RoleAccess } from "./role-grid.ts";

export type DeskTarget = { keyId: string; secret: string; deskUrl: string; deskKey: string };
export type DeskPushResult = { sent: number; failed: string[] };

/** The desk's RPC endpoint, or null unless it is a plain https origin. */
export function deskRpcUrl(deskUrl: string): string | null {
  try {
    const u = new URL(deskUrl);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    return `${u.origin}/rest/v1/rpc/forecourt_apply_role_access`;
  } catch {
    return null;
  }
}

/** The RPC arguments for one desk. */
export function buildRoleAccessPush(
  target: { keyId: string; secret: string },
  access: RoleAccess | null,
  nowMs = Date.now(),
) {
  const p_body = JSON.stringify({ key_id: target.keyId, role_access: access ?? null });
  const p_ts = String(Math.floor(nowMs));
  return { p_body, p_ts, p_sig: signDeskBody(target.secret, p_ts, p_body) };
}

/** Send to every desk. Never throws: a desk that is down is listed in failed. */
export async function pushRoleAccess(
  targets: DeskTarget[],
  access: RoleAccess | null,
  deps: { fetch: typeof fetch; nowMs?: number; timeoutMs?: number },
): Promise<DeskPushResult> {
  const failed: string[] = [];
  let sent = 0;
  for (const t of targets) {
    const url = deskRpcUrl(t.deskUrl);
    if (!url || !t.deskKey) {
      failed.push(t.keyId);
      continue;
    }
    try {
      const res = await deps.fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: t.deskKey,
        },
        body: JSON.stringify(buildRoleAccessPush(t, access, deps.nowMs ?? Date.now())),
        signal: AbortSignal.timeout(deps.timeoutMs ?? 5000),
      });
      if (res.ok) sent++;
      else failed.push(t.keyId);
    } catch {
      failed.push(t.keyId);
    }
  }
  return { sent, failed };
}
