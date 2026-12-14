/**
 * First-party funnel events, stored in Forecourt's own control plane
 * (public.funnel_events, see supabase/funnel-events.sql).
 *
 * Tracking must never break a dealer flow: every function here swallows and
 * logs its own errors, and callers do not need to await it.
 *
 * No emails, names or phone numbers are stored. Metadata keeps only short
 * labels from an allow list.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../env.server.ts";

/** Service role client, or null when the key is not set. Same as sbAdmin, kept free of `@/` imports for tests. */
// Forecourt control plane only (hxodmtmrnpxzkfwhrsjg), same as src/lib/sb.ts.
const FORECOURT_SUPABASE_URL = "https://hxodmtmrnpxzkfwhrsjg.supabase.co";

function sbAdmin(): SupabaseClient | null {
  const key = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("GROK_SUPABASE_SERVICE_ROLE_KEY");
  if (!key) return null;
  return createClient(FORECOURT_SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const FUNNEL_EVENTS = [
  "signup_started",
  "signup_finished",
  "checkout_started",
  "checkout_done",
  "first_deal_logged",
] as const;
export type FunnelEvent = (typeof FUNNEL_EVENTS)[number];

export type FunnelInput = {
  event: FunnelEvent;
  tenantId?: number | null;
  userId?: string | null;
  anonSessionId?: string | null;
  metadata?: Record<string, unknown> | null;
  /** One row per key. A repeat (webhook retry, second save) is ignored. */
  dedupeKey?: string | null;
};

export type FunnelRow = {
  event: FunnelEvent;
  tenant_id: number | null;
  user_id: string | null;
  anon_session_id: string | null;
  metadata: Record<string, string | number | boolean>;
  dedupe_key: string | null;
};

/** Short labels only. Anything else, including any contact detail, is dropped. */
const META_KEYS = new Set(["plan", "billing", "kind", "site_count", "method", "source", "mode"]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ANON = /^[A-Za-z0-9_-]{8,64}$/;

export function isFunnelEvent(v: unknown): v is FunnelEvent {
  return typeof v === "string" && (FUNNEL_EVENTS as readonly string[]).includes(v);
}

export function cleanMetadata(meta: Record<string, unknown> | null | undefined): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!meta) return out;
  for (const [k, v] of Object.entries(meta)) {
    if (!META_KEYS.has(k)) continue;
    if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    else if (typeof v === "boolean") out[k] = v;
    else if (typeof v === "string" && v.length > 0 && v.length <= 40 && !v.includes("@")) out[k] = v;
  }
  return out;
}

export function cleanAnonId(v: unknown): string | null {
  return typeof v === "string" && ANON.test(v) ? v : null;
}

/** Returns null for anything that must not be written. */
export function toFunnelRow(input: FunnelInput): FunnelRow | null {
  if (!isFunnelEvent(input.event)) return null;
  const tenant = typeof input.tenantId === "number" && Number.isInteger(input.tenantId) && input.tenantId > 0 ? input.tenantId : null;
  const user = typeof input.userId === "string" && UUID.test(input.userId) ? input.userId.toLowerCase() : null;
  const dedupeKey = typeof input.dedupeKey === "string" && input.dedupeKey.length > 0 && input.dedupeKey.length <= 200 ? input.dedupeKey : null;
  return {
    event: input.event,
    tenant_id: tenant,
    user_id: user,
    anon_session_id: cleanAnonId(input.anonSessionId),
    metadata: cleanMetadata(input.metadata),
    dedupe_key: dedupeKey,
  };
}

export type InsertResult = { error: { code?: string; message: string } | null };
export type FunnelWriter = { insert: (row: FunnelRow) => PromiseLike<InsertResult> };

export function supabaseFunnelWriter(sb: SupabaseClient): FunnelWriter {
  return { insert: (row) => sb.from("funnel_events").insert(row) as unknown as PromiseLike<InsertResult> };
}

export type RecordOutcome = "written" | "duplicate" | "skipped" | "failed";

/** Writes one event. Never throws. A unique clash on dedupe_key counts as duplicate. */
export async function recordWith(writer: FunnelWriter | null, input: FunnelInput, log: Pick<Console, "warn"> = console): Promise<RecordOutcome> {
  try {
    const row = toFunnelRow(input);
    if (!row) return "skipped";
    if (!writer) return "skipped";
    const { error } = await writer.insert(row);
    if (!error) return "written";
    if (error.code === "23505") return "duplicate";
    log.warn("[funnel] could not record " + row.event + ": " + error.message);
    return "failed";
  } catch (err) {
    log.warn("[funnel] could not record " + String(input?.event) + ":", err instanceof Error ? err.message : err);
    return "failed";
  }
}

/** Server entry point: service role client, never throws. */
export async function recordFunnelEvent(input: FunnelInput): Promise<RecordOutcome> {
  try {
    const admin = sbAdmin();
    return await recordWith(admin ? supabaseFunnelWriter(admin) : null, input);
  } catch (err) {
    console.warn("[funnel] could not record", input?.event, err instanceof Error ? err.message : err);
    return "failed";
  }
}

export const dedupe = {
  signupStarted: (userId: string) => "signup_started:" + userId.toLowerCase(),
  signupFinished: (userId: string) => "signup_finished:" + userId.toLowerCase(),
  checkoutStarted: (sessionId: string) => "checkout_started:" + sessionId,
  checkoutDone: (sessionId: string) => "checkout_done:" + sessionId,
  firstDeal: (tenantId: number) => "first_deal_logged:" + tenantId,
};

/**
 * signup_started: someone asked for an email sign-in code.
 *
 * The code request goes from the browser straight to Supabase, so the browser
 * tells us afterwards (POST /api/funnel/signup-started). We do not trust that
 * call to say who it was: the server looks the address up with the service
 * role and only records when the account was made in the last few minutes and
 * has never signed in. With shouldCreateUser on, a first code request creates
 * the account, so that is a first time request. The address itself is never
 * stored. Returning people asking for a new code are not counted.
 */
export const SIGNUP_STARTED_WINDOW_MS = 10 * 60 * 1000;

export type AuthUserLike = { id: string; created_at?: string | null; last_sign_in_at?: string | null };

export function isFirstCodeRequest(user: AuthUserLike | null, now: Date = new Date()): boolean {
  if (!user?.created_at) return false;
  if (user.last_sign_in_at) return false;
  const created = Date.parse(user.created_at);
  if (!Number.isFinite(created)) return false;
  const age = now.getTime() - created;
  return age >= -60_000 && age <= SIGNUP_STARTED_WINDOW_MS;
}

type Lookup = (email: string) => Promise<AuthUserLike | null>;

/** Finds an auth user by email through the admin API, without storing the email. */
export function adminEmailLookup(admin: SupabaseClient): Lookup {
  return async (email) => {
    const want = email.trim().toLowerCase();
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) return null;
      const hit = data.users.find((u) => (u.email ?? "").toLowerCase() === want);
      if (hit) return { id: hit.id, created_at: hit.created_at, last_sign_in_at: hit.last_sign_in_at ?? null };
      if (data.users.length < 1000) return null;
    }
    return null;
  };
}

export async function recordSignupStarted(
  deps: { lookup: Lookup; write: (input: FunnelInput) => Promise<RecordOutcome>; now?: Date },
  input: { email: unknown; anonSessionId?: unknown },
): Promise<RecordOutcome> {
  try {
    if (typeof input.email !== "string" || input.email.length > 320 || !input.email.includes("@")) return "skipped";
    const user = await deps.lookup(input.email);
    if (!user || !isFirstCodeRequest(user, deps.now)) return "skipped";
    return await deps.write({
      event: "signup_started",
      userId: user.id,
      anonSessionId: cleanAnonId(input.anonSessionId),
      metadata: { method: "email_code" },
      dedupeKey: dedupe.signupStarted(user.id),
    });
  } catch (err) {
    console.warn("[funnel] signup_started failed:", err instanceof Error ? err.message : err);
    return "failed";
  }
}

/**
 * signup_finished: the first time a signed-in, verified, non-staff account is
 * seen by the server (whoAmI runs straight after every successful sign-in).
 * Once per user. Staff are left out so team sign-ins do not count as dealers.
 */
export const SIGNUP_FINISHED_MAX_ACCOUNT_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export async function recordSignupFinished(userId: string, team: boolean, createdAt?: string | null, now: Date = new Date()): Promise<void> {
  if (team || !userId) return;
  // Accounts older than 30 days signed up before tracking (or long ago), so a
  // later sign-in is not a new sign-up. Keeps existing dealers out of the count.
  const created = createdAt ? Date.parse(createdAt) : NaN;
  if (!Number.isFinite(created) || now.getTime() - created > SIGNUP_FINISHED_MAX_ACCOUNT_AGE_MS) return;
  await recordFunnelEvent({
    event: "signup_finished",
    userId,
    dedupeKey: dedupe.signupFinished(userId),
  });
}
