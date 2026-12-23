// Synthetic Supabase roles and the real control-plane SQL shared by offline tests.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { projectRoot } from "./with-app-env.mjs";

const sqlDir = join(projectRoot(), "supabase");
const read = (f) => readFileSync(join(sqlDir, f), "utf8");

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const STAFF = "00000000-0000-0000-0000-0000000000ff";

const SUPABASE_STUB = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
create table auth.sessions (id uuid primary key, user_id uuid not null);
create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid not null, provider text not null);
create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid not null, factor_type text not null, status text not null);
-- Stub only: every user gets one session whose id is the user id (session_id in the claims below).
create function auth.stub_session() returns trigger language plpgsql as $s$ begin insert into auth.sessions values (new.id, new.id) on conflict do nothing; return new; end $s$;
create trigger stub_session after insert on auth.users for each row execute function auth.stub_session();
create function auth.jwt() returns jsonb language sql stable as
  $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
`;

const GRANTS = `
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
`;

async function freshDb() {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  for (const f of ["control-plane.sql", "billing.sql", "team-owner-only.sql", "portal.sql", "staff.sql", "build.sql", "archive.sql"]) {
    await db.exec(read(f));
  }
  // Applied twice: the file says it is safe to run more than once.
  await db.exec(read("entitlement-guard.sql"));
  await db.exec(read("entitlement-guard.sql"));
  await db.exec(GRANTS);
  await db.exec(`
    insert into auth.users values ('${A}', 'a@dealer.test'), ('${B}', 'b@dealer.test'), ('${STAFF}', 'ops@forecourt.me');
    insert into team_members (email, role, status) values ('ops@forecourt.me', 'operator', 'active')
      on conflict (email) do update set status = 'active';
  `);
  return db;
}

/** Run `sql` as a Supabase request: role plus JWT claims, like PostgREST does. */
async function as(db, who, sql, params = []) {
  const claims =
    who === "service_role"
      ? { role: "service_role" }
      : { sub: who.id, email: who.email, role: "authenticated", session_id: who.id };
  const role = who === "service_role" ? "service_role" : "authenticated";
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(`set role ${role}`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

export { A, B, STAFF, read, SUPABASE_STUB, GRANTS, freshDb, as };
