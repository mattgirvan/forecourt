import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ROLES, gpFor, planRoles, visibleMissing } from "../src/roles.js";

// forecourt/src/lib/role-grid.ts: "See GP and margins" is on where seesGp === "Yes".
const FORECOURT_GP_DEFAULT = { sales: false, management: true, progressor: false, host: false, admin: false, accounts: false, principal: true };

test("GP defaults match the Forecourt account page", () => {
  for (const [role, on] of Object.entries(FORECOURT_GP_DEFAULT)) {
    assert.equal(gpFor(role, null).see, on, role);
  }
  assert.deepEqual(Object.keys(ROLES).sort(), Object.keys(FORECOURT_GP_DEFAULT).sort());
});

test("0009 database defaults match too", () => {
  const sql = readFileSync(new URL("../supabase/migrations/0009_gp_privacy.sql", import.meta.url), "utf8");
  const m = sql.match(/p_role in \(([^)]*)\)/);
  const on = m[1].split(",").map((s) => s.trim().replace(/'/g, ""));
  assert.deepEqual(on.sort(), Object.keys(FORECOURT_GP_DEFAULT).filter((r) => FORECOURT_GP_DEFAULT[r]).sort());
});

test("sales do not see GP unless the dealer switches it on", () => {
  assert.deepEqual(gpFor("sales", null), { see: false, edit: false });
  assert.deepEqual(gpFor("sales", { sales: { gp: true } }), { see: true, edit: true });
  assert.deepEqual(gpFor("management", { management: { gp: false } }), { see: false, edit: false });
});

test("seeing GP is not editing it: principal and accounts read only", () => {
  assert.deepEqual(gpFor("principal", null), { see: true, edit: false });
  assert.deepEqual(gpFor("accounts", { accounts: { gp: true } }), { see: true, edit: false });
});

test("junk in the switch falls back to the default", () => {
  assert.equal(gpFor("sales", { sales: { gp: "yes" } }).see, false);
  assert.equal(gpFor("nobody", { nobody: { gp: true } }).see, false);
  assert.equal(gpFor("management", "junk").see, true);
});

test("roles without GP never see the GP gap", () => {
  assert.deepEqual(visibleMissing(["V5", "GP"], false), ["V5"]);
  assert.deepEqual(visibleMissing(["V5", "GP"], true), ["V5", "GP"]);
  assert.deepEqual(visibleMissing(undefined, false), []);
});

test("plan roles", () => {
  assert.deepEqual(planRoles("trial"), ["sales", "management", "host", "progressor"]);
  assert.ok(!planRoles("site").includes("principal"));
  assert.ok(planRoles("group").includes("principal"));
});

test("the desk never asks for orders.gp", () => {
  const store = readFileSync(new URL("../src/data/store.js", import.meta.url), "utf8");
  assert.ok(!/from\("orders"\)\.select\("\*"\)/.test(store), 'no select("*") on orders');
  const cols = store.match(/ORDER_COLUMNS =\s*"([^"]+)"/)[1].split(",").map((c) => c.trim());
  assert.ok(!cols.includes("gp"));
  assert.ok(!cols.includes("*"));
});
