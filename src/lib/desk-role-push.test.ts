import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  buildRoleAccessPush,
  deskRpcUrl,
  pushRoleAccess,
  type DeskTarget,
} from "./desk-role-push.ts";

const SECRET = "s".repeat(40);
const NOW = 1_800_000_000_123;
const desk = (over: Partial<DeskTarget> = {}): DeskTarget => ({
  keyId: "desk_a",
  secret: SECRET,
  deskUrl: "https://abc.supabase.co",
  deskKey: "pk_test",
  ...over,
});

test("signs timestamp.body with the desk secret, timestamp in milliseconds", () => {
  const p = buildRoleAccessPush(desk(), { sales: { gp: true } }, NOW);
  assert.equal(p.p_ts, "1800000000123");
  assert.equal(
    p.p_sig,
    "v1=" +
      createHmac("sha256", SECRET)
        .update(p.p_ts + "." + p.p_body)
        .digest("hex"),
  );
  assert.deepEqual(JSON.parse(p.p_body), {
    key_id: "desk_a",
    role_access: { sales: { gp: true } },
  });
});

test("no overrides is sent as null, so the desk goes back to defaults", () => {
  assert.equal(JSON.parse(buildRoleAccessPush(desk(), null, NOW).p_body).role_access, null);
});

test("desk URL must be https", () => {
  assert.equal(
    deskRpcUrl("https://abc.supabase.co/"),
    "https://abc.supabase.co/rest/v1/rpc/forecourt_apply_role_access",
  );
  assert.equal(deskRpcUrl("http://abc.supabase.co"), null);
  assert.equal(deskRpcUrl("https://u:p@abc.supabase.co"), null);
  assert.equal(deskRpcUrl("not a url"), null);
});

test("posts to each desk with its publishable key, counts what failed, never throws", async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const fake = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (url.includes("down")) throw new Error("offline");
    return new Response("{}", { status: url.includes("bad") ? 401 : 200 });
  }) as unknown as typeof fetch;
  const r = await pushRoleAccess(
    [
      desk(),
      desk({ keyId: "desk_down", deskUrl: "https://down.supabase.co" }),
      desk({ keyId: "desk_bad", deskUrl: "https://bad.supabase.co" }),
      desk({ keyId: "desk_http", deskUrl: "http://x.co" }),
    ],
    { sales: { gp: true } },
    { fetch: fake, nowMs: NOW },
  );
  assert.deepEqual(r, { sent: 1, failed: ["desk_down", "desk_bad", "desk_http"] });
  assert.equal(calls.length, 3);
  const h = calls[0].init.headers as Record<string, string>;
  assert.equal(h.apikey, "pk_test");
  const args = JSON.parse(String(calls[0].init.body));
  assert.deepEqual(Object.keys(args).sort(), ["p_body", "p_sig", "p_ts"]);
});
