import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

test("demo counters are aggregate only and reject free text and public access", async () => {
  const db = new PGlite();
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    await db.exec(readFileSync(new URL("../supabase/demo-totals.sql", import.meta.url), "utf8"));
    const bump = "select count_demo('linkedin','photos','view')";
    await db.exec("set role service_role");
    await db.query(bump);
    await db.query(bump);
    assert.deepEqual((await db.query("select hits::int from demo_totals")).rows, [{ hits: 2 }]);
    await assert.rejects(db.query("select count_demo('email@example.org','photos','view')"), /check constraint/);
    for (const role of ["anon","authenticated"]) {
      await db.exec("reset role; set role " + role);
      await assert.rejects(db.query(bump), /permission denied/);
      await assert.rejects(db.query("select * from demo_totals"), /permission denied/);
    }
  } finally { await db.close(); }
});
