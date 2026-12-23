import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanMetadata,
  dedupe,
  isFirstCodeRequest,
  recordSignupStarted,
  recordWith,
  toFunnelRow,
  type FunnelRow,
  type FunnelWriter,
} from "./funnel-events.ts";
import { parseDeskEvent } from "../desk-events.ts";
import { handleDeskEvent, type DeskEventDeps } from "./desk-events-server.ts";
import { signDeskBody } from "../desk-events.ts";

const USER = "11111111-2222-4333-8444-555555555555";

/** In-memory table with the same unique rule as funnel_events_dedupe_key_idx. */
function memoryTable(opts: { fail?: boolean } = {}) {
  const rows: FunnelRow[] = [];
  const keys = new Set<string>();
  const writer: FunnelWriter = {
    insert: async (row) => {
      if (opts.fail) throw new Error("database down");
      if (row.dedupe_key && keys.has(row.dedupe_key)) return { error: { code: "23505", message: "duplicate key" } };
      if (row.dedupe_key) keys.add(row.dedupe_key);
      rows.push(row);
      return { error: null };
    },
  };
  return { rows, writer };
}
const quiet = { warn: () => {} };

test("only the five allowed events are written", async () => {
  const t = memoryTable();
  assert.equal(await recordWith(t.writer, { event: "page_view" as never }, quiet), "skipped");
  assert.equal(toFunnelRow({ event: "nope" as never }), null);
  assert.equal(t.rows.length, 0);
});

test("metadata keeps short labels and drops emails and unknown keys", () => {
  assert.deepEqual(
    cleanMetadata({ plan: "site", billing: "trial", email: "a@b.co", name: "Jo", kind: "x@y.z", phone: "01224", site_count: 2 }),
    { plan: "site", billing: "trial", site_count: 2 },
  );
});

test("bad ids are dropped rather than stored", () => {
  const row = toFunnelRow({ event: "signup_finished", userId: "not-a-uuid", tenantId: -3, anonSessionId: "a b" });
  assert.equal(row?.user_id, null);
  assert.equal(row?.tenant_id, null);
  assert.equal(row?.anon_session_id, null);
});

test("checkout_done is idempotent: webhook retries write one row", async () => {
  const t = memoryTable();
  const ev = { event: "checkout_done" as const, tenantId: 3, dedupeKey: dedupe.checkoutDone("cs_test_1") };
  assert.equal(await recordWith(t.writer, ev, quiet), "written");
  assert.equal(await recordWith(t.writer, ev, quiet), "duplicate");
  assert.equal(await recordWith(t.writer, ev, quiet), "duplicate");
  assert.equal(await recordWith(t.writer, { ...ev, dedupeKey: dedupe.checkoutDone("cs_test_2") }, quiet), "written");
  assert.equal(t.rows.length, 2);
});

test("first_deal_logged counts once per tenant", async () => {
  const t = memoryTable();
  await recordWith(t.writer, { event: "first_deal_logged", tenantId: 7, dedupeKey: dedupe.firstDeal(7) }, quiet);
  await recordWith(t.writer, { event: "first_deal_logged", tenantId: 7, dedupeKey: dedupe.firstDeal(7) }, quiet);
  await recordWith(t.writer, { event: "first_deal_logged", tenantId: 8, dedupeKey: dedupe.firstDeal(8) }, quiet);
  assert.deepEqual(t.rows.map((r) => r.tenant_id), [7, 8]);
});

test("tracking never throws: database errors and missing service role are swallowed", async () => {
  const t = memoryTable({ fail: true });
  assert.equal(await recordWith(t.writer, { event: "signup_finished", userId: USER }, quiet), "failed");
  assert.equal(await recordWith(null, { event: "signup_finished", userId: USER }, quiet), "skipped");
  const missingTable: FunnelWriter = { insert: async () => ({ error: { code: "42P01", message: "relation funnel_events does not exist" } }) };
  assert.equal(await recordWith(missingTable, { event: "checkout_started" }, quiet), "failed");
});

test("signup_started: first code request only (new account, never signed in)", () => {
  const now = new Date("2026-12-14T20:00:00Z");
  assert.equal(isFirstCodeRequest({ id: USER, created_at: "2026-12-14T19:59:00Z", last_sign_in_at: null }, now), true);
  assert.equal(isFirstCodeRequest({ id: USER, created_at: "2026-12-01T10:00:00Z", last_sign_in_at: null }, now), false);
  assert.equal(isFirstCodeRequest({ id: USER, created_at: "2026-12-14T19:59:00Z", last_sign_in_at: "2026-12-14T19:59:30Z" }, now), false);
  assert.equal(isFirstCodeRequest(null, now), false);
});

test("signup_started stores the user id, never the email, and only once", async () => {
  const t = memoryTable();
  const now = new Date("2026-12-14T20:00:00Z");
  const deps = {
    lookup: async () => ({ id: USER, created_at: "2026-12-14T19:59:00Z", last_sign_in_at: null }),
    write: (i: Parameters<typeof recordWith>[1]) => recordWith(t.writer, i, quiet),
    now,
  };
  assert.equal(await recordSignupStarted(deps, { email: "dealer@example.co.uk", anonSessionId: "abc12345xyz" }), "written");
  assert.equal(await recordSignupStarted(deps, { email: "dealer@example.co.uk" }), "duplicate");
  assert.equal(t.rows.length, 1);
  assert.equal(t.rows[0].user_id, USER);
  assert.ok(!JSON.stringify(t.rows[0]).includes("example"));
  const returning = { ...deps, lookup: async () => ({ id: USER, created_at: "2026-01-01T00:00:00Z", last_sign_in_at: "2026-12-10T00:00:00Z" }) };
  assert.equal(await recordSignupStarted(returning, { email: "dealer@example.co.uk" }), "skipped");
  const broken = { ...deps, lookup: async () => { throw new Error("admin down"); } };
  assert.equal(await recordSignupStarted(broken, { email: "dealer@example.co.uk" }), "failed");
});

test("desk first_deal_logged is parsed, recorded once per tenant, and sends no email", async () => {
  assert.deepEqual(parseDeskEvent(JSON.stringify({ event_id: "first_deal_logged", kind: "first_deal_logged" }))?.kind, "first_deal_logged");
  const SECRET = "k".repeat(40);
  const NOW = 1_800_000_000;
  const t = memoryTable();
  const sent: unknown[] = [];
  const notes: unknown[] = [];
  const deps: DeskEventDeps = {
    findLink: async (k) => (k === "desk_rm" ? { tenantId: 7, keyId: "desk_rm", secret: SECRET, revoked: false } : null),
    loadAccount: async () => ({ plan: "site", sites: [] }),
    applySiteState: async () => null,
    recordSite: async () => null,
    send: async (_t, ev) => void sent.push(ev),
    note: async (_t, title) => void notes.push(title),
    recordFirstDeal: (tenantId) => recordWith(t.writer, { event: "first_deal_logged", tenantId, dedupeKey: dedupe.firstDeal(tenantId) }, quiet),
    nowSeconds: NOW,
  };
  const raw = JSON.stringify({ event_id: "first_deal_logged", kind: "first_deal_logged" });
  const ts = String(NOW);
  const req = { keyId: "desk_rm", timestamp: ts, signature: signDeskBody(SECRET, ts, raw), raw };
  assert.deepEqual(await handleDeskEvent(req, deps), { status: 200, body: { ok: true, kind: "first_deal_logged" } });
  assert.equal((await handleDeskEvent(req, deps)).status, 200);
  assert.equal(t.rows.length, 1);
  assert.equal(sent.length, 0);
  assert.equal(notes.length, 0);
  const bad = { ...req, signature: signDeskBody("x".repeat(40), ts, raw) };
  assert.equal((await handleDeskEvent(bad, deps)).status, 401);
});

import { campaignSource, summarise, validCount } from "../demo-counts.ts";
test("demo campaign counts only keep broad labels and separate clicks from tries", () => {
  assert.equal(campaignSource("?utm_source=LinkedIn&name=drop"), "linkedin");
  assert.equal(campaignSource("?utm_source=person%40example.org"), "other");
  assert.equal(campaignSource("?utm_source=staff"), null);
  assert.equal(validCount({ action: "booked", page: "home", channel: "intro" } as never), false);
  assert.deepEqual(summarise([
    { page: "photos", channel: "intro", action: "view", hits: 3 },
    { page: "photos", channel: "intro", action: "try", hits: 1 },
    { page: "photos", channel: "intro", action: "booking_click", hits: 2 },
  ]), [{ page: "photos", channel: "intro", view: 3, try: 1, booking_click: 2 }]);
});
