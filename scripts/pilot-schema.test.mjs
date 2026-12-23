// Fresh Office database rehearsal. No URLs, credentials, hosted writes or dealership data.
import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { SUPABASE_STUB, read } from "./rehearsal-db.mjs";

const baseline = [
  "control-plane",
  "billing",
  "team-owner-only",
  "portal",
  "staff",
  "build",
  "archive",
  "entitlement-guard",
  "signin-verified-guard",
  "email-log",
  "funnel-events",
];
const changes = [
  "start-site-trial",
  "pilot-receipt",
  "daily-billing",
  "demo-totals",
  "demo-meetings",
];

test("first pilot schema installs on an empty Office and the release SQL reruns safely", async () => {
  const db = new PGlite();
  try {
    await db.exec(SUPABASE_STUB);
    await db.exec("alter table auth.identities add column identity_data jsonb");
    for (const file of [...baseline, ...changes, ...changes]) {
      await db.exec(read(file + ".sql"));
    }
    const { rows } = await db.query(`
      select relname, relrowsecurity,
        has_table_privilege('anon',oid,'SELECT, INSERT, UPDATE, DELETE') as visitor,
        has_table_privilege('authenticated',oid,'SELECT, INSERT, UPDATE, DELETE') as dealer,
        has_table_privilege('service_role',oid,'SELECT') and
        has_table_privilege('service_role',oid,'UPDATE') and
        has_table_privilege('service_role',oid,'INSERT') as server
      from pg_class where relnamespace='public'::regnamespace
      and relname in ('daily_billing','demo_meetings','demo_totals')`);
    assert.equal(rows.length, 3);
    for (const { relname, ...access } of rows) {
      assert.deepEqual(
        access,
        { relrowsecurity: true, visitor: false, dealer: false, server: true },
        relname,
      );
    }
    const checks = await db.query(`
      select exists(select from pg_trigger where tgrelid='public.orders'::regclass
        and tgname='record_first_pilot' and tgenabled='O') as receipt,
        has_function_privilege('service_role','public.start_site_trial(integer,uuid)','EXECUTE') as server,
        has_function_privilege('anon','public.start_site_trial(integer,uuid)','EXECUTE') as visitor,
        has_function_privilege('authenticated','public.start_site_trial(integer,uuid)','EXECUTE') as dealer`);
    assert.deepEqual(checks.rows, [{ receipt: true, server: true, visitor: false, dealer: false }]);
  } finally {
    await db.close();
  }
});
