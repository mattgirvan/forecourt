import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

test("daily report is service-only and replaces the last snapshot", async () => {
  const db = new PGlite();
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    const sql = readFileSync(new URL("../supabase/daily-billing.sql", import.meta.url), "utf8");
    await db.exec(sql);
    await db.exec(sql);
    await db.exec("set role service_role; insert into daily_billing(report) values ('{}'); insert into daily_billing(report) values ('{\"checked\":2}') on conflict(singleton) do update set report = excluded.report;");
    assert.deepEqual((await db.query("select report from daily_billing")).rows, [{ report: { checked: 2 } }]);
    for (const role of ["anon", "authenticated"]) {
      await db.exec("reset role; set role " + role);
      await assert.rejects(db.query("select * from daily_billing"), /permission denied/);
      await assert.rejects(db.query("update daily_billing set report = '{}'"), /permission denied/);
    }
  } finally { await db.close(); }
});
