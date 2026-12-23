import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { migrations, verifyDeskSchema } from "../src/lib/server/desk-release.ts";
import { projectRoot } from "./with-app-env.mjs";
import { join } from "node:path";

const root = join(projectRoot(), "desk-template/supabase/migrations");
const sql = Object.keys(migrations).sort().map(name => readFileSync(join(root,name), "utf8"));
const roles = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
  create function auth.jwt() returns jsonb language sql stable as
    $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on all functions in schema auth to anon, authenticated;
`;
async function as(db, email, stmt) {
  return db.transaction(async tx => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ email })]);
    await tx.exec("set local role authenticated");
    return (await tx.query(stmt)).rows;
  });
}
const host = "host@fiction.test";
const query = "select id,photo_status,body_type,fuel_type,photo_status_at is not null as timed from stock order by id";
const expected = [{id:"estate",photo_status:"done",body_type:"estate",fuel_type:"electric",timed:true}];

test("the Desk fixture matches every release blob", () => {
  verifyDeskSchema(readdirSync(root).map(name => ({
    name, type:"file", sha:execFileSync("git", ["hash-object", join(root,name)], {encoding:"utf8"}).trim(),
  })));
});

for (const stopped of [false,true]) {
  test(stopped ? "resume after 0009, restore a backup, verify access and stock" : "clean Desk, scoped photo handover and customer separation", async () => {
    let db = new PGlite({extensions:{pgcrypto}});
    try {
      await db.exec(roles);
      for (const migration of sql.slice(0, stopped ? 9 : sql.length)) await db.exec(migration);
      await db.exec(`
        grant usage on schema public to anon, authenticated;
        grant select,insert,update,delete on all tables in schema public to authenticated;
        insert into sites(code,name,status) values ('N','North Demo','live'),('S','South Demo','live');
        insert into staff_users(email,role,site) values ('host@fiction.test','host','N');
        insert into staff_sites(email,site_code) values ('host@fiction.test','N');
        insert into stock(id,vin,vehicle,car_type,site) values
          ('estate','TEST0000000123456','Estate','Used','N'),('other','TEST0000000123457','SUV','New','S');
      `);
      if (stopped) {
        await assert.rejects(db.query(query), /photo_status/);
        await assert.rejects(db.transaction(async tx => { await tx.exec(sql[9]); throw Error("simulated stop"); }),/simulated stop/);
        await assert.rejects(db.query(query), /photo_status/);
        for (const migration of sql.slice(9)) await db.exec(migration);
        for (const migration of sql.slice(9)) await db.exec(migration);
      }
      assert.equal((await as(db,host,query))[0].photo_status,"waiting");
      assert.deepEqual(await as(db,host,"update stock set photo_status='studio' where id='other' returning id"),[]);
      await as(db,host,"update stock set photo_status='studio' where id='estate'");
      await as(db,host,"update stock set photo_status='done', body_type='estate', fuel_type='electric' where id='estate'");
      assert.deepEqual(await as(db,host,query),expected);
      if (stopped) {
        const backup = await db.dumpDataDir();
        await db.close();
        db = new PGlite({extensions:{pgcrypto},loadDataDir:backup});
      }
      assert.deepEqual(await as(db,host,query),expected);
      assert.deepEqual(await as(db,"buyer@fiction.test",query),[]);
      assert.deepEqual(await as(db,"buyer@fiction.test","update stock set photo_status='waiting' returning id"),[]);
      assert.equal((await db.query("select photo_status from stock where id='other'")).rows[0].photo_status,"waiting");
    } finally { await db.close(); }
  });
}
