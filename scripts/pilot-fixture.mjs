// Offline adapter for the compiled Vercel webhook. Only the REST operations
// exercised by the fixture are supported. This is not a Supabase server.
import assert from "node:assert/strict";
import Stripe from "stripe";
import { A, B, freshDb, read, as } from "./rehearsal-db.mjs";

const host = "https://rehearsal.invalid";
assert.equal(process.env.VITE_SUPABASE_URL, host, "Use node scripts/rehearse-pilot.mjs");
const mail = [],
  unexpected = [];
const secret = "whsec_offline";
Object.assign(process.env, {
  VERCEL: "1",
  VERCEL_ENV: "preview",
  EMAIL_MODE: "team",
  EMAIL_TEAM_TO: "sink@fiction.test",
  RESEND_API_KEY: "re_offline",
  SUPABASE_SERVICE_ROLE_KEY: "fixture-only",
  STRIPE_WEBHOOK_SECRET: secret,
  STRIPE_SECRET_KEY: "sk_test_fixture",
});
const db = await freshDb();
const one = async (query) => (await db.query(query)).rows[0];
function name(raw) {
  assert.match(raw, /^[a-z][a-z0-9_]*$/);
  return '"' + raw + '"';
}
async function rest(request, url) {
  const relation = url.pathname.split("/").at(-1);
  assert.ok(
    ["orders", "tenants", "team_members", "email_log", "build_events", "funnel_events"].includes(
      relation,
    ),
  );
  const table = name(relation);
  const query = url.searchParams;
  const params = [];
  const bind = (value) => "$" + params.push(value);
  const fields = query.get("select")?.split(",").map(name).join(",") || "*";
  const filters = [];
  for (const [key, value] of query) {
    if (["limit", "select"].includes(key)) continue;
    const col = name(key);
    if (value === "is.null") filters.push(col + " is null");
    else {
      const m = /^(eq|neq)\.(.+)$/.exec(value);
      assert.ok(m, "unsupported filter");
      filters.push(col + (m[1] === "eq" ? "=" : "<>") + bind(m[2]));
    }
  }
  const where = filters.length ? " where " + filters.join(" and ") : "";
  let stmt;
  if (request.method === "GET") {
    stmt = "select " + fields + " from " + table + where;
    if (query.has("limit")) stmt += " limit " + bind(query.get("limit"));
  } else {
    const obj = await request.json();
    const keys = Object.keys(obj);
    if (request.method === "POST") {
      stmt =
        "insert into " +
        table +
        " (" +
        keys.map(name).join(",") +
        ") values (" +
        keys.map((k) => bind(obj[k])).join(",") +
        ")";
    } else {
      assert.equal(request.method, "PATCH");
      assert.ok(where);
      stmt =
        "update " +
        table +
        " set " +
        keys.map((k) => name(k) + "=" + bind(obj[k])).join(",") +
        where;
    }
    if (query.has("select")) stmt += " returning " + fields;
  }
  try {
    const { rows } = await as(db, "service_role", stmt, params);
    if (request.method !== "GET" && !query.has("select"))
      return new Response(null, { status: 204 });
    return Response.json(
      request.headers.get("accept")?.includes("pgrst.object") ? (rows[0] ?? null) : rows,
    );
  } catch (e) {
    if (e.code !== "23505" && e.constraint !== "queue_outage") unexpected.push(e.message);
    return Response.json(
      { code: e.code, message: e.message },
      { status: e.code === "23505" ? 409 : 400 },
    );
  }
}

globalThis.fetch = async (input, init) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  try {
    if (url.origin === host && url.pathname.startsWith("/rest/v1/")) return await rest(req, url);
    if (url.href === host + "/auth/v1/admin/users/" + A)
      return Response.json({ id: A, email: "owner@fiction.test" });
    if (url.href === "https://api.resend.com/emails" && req.method === "POST") {
      const message = await req.json();
      assert.deepEqual([message.to].flat(), ["sink@fiction.test"]);
      mail.push(message);
      return Response.json({ id: "captured-locally" });
    }
    throw Error("Unexpected external request blocked: " + url.hostname);
  } catch (err) {
    unexpected.push(err.message);
    return new Response("Blocked", { status: 400 });
  }
};

try {
  for (const f of [
    "email-log.sql",
    "funnel-events.sql",
    "daily-billing.sql",
    "demo-meetings.sql",
    "demo-totals.sql",
    "start-site-trial.sql",
    "pilot-receipt.sql",
  ])
    await db.exec(read(f));
  // Simulate Supabase's default service grants only.
  await db.exec(
    "grant all on all tables in schema public to service_role; grant all on all sequences in schema public to service_role;",
  );
  await db.query(
    "insert into tenants (user_id,slug,name,email,status,plan,billing) values ($1,'demo','Fictional Motors','owner@fiction.test','briefing','site','trial')",
    [A],
  );
  await db.query(
    "insert into orders (tenant_id,user_id,plan,kind,status,amount_pence,stripe_session_id) values (1,$1,'site','trial','pending',150000,'cs_live_offline')",
    [A],
  );
  const { default: app } = await import("../.vercel/output/functions/__server.func/index.mjs");
  const stripe = new Stripe("sk_test_fixture");
  const route = "https://rehearsal.invalid/api/stripe/webhook";
  const checkout = {
    id: "cs_live_offline",
    payment_status: "paid",
    status: "complete",
    mode: "payment",
    amount_total: 150000,
    currency: "gbp",
    customer: "cus_fixture",
    metadata: { order_id: "1", tenant_id: "1", user_id: A, kind: "trial" },
  };
  async function deliver(expected, object = checkout, tamper = false) {
    const payload = JSON.stringify({
      object: "event",
      id: "evt_fixture",
      type: "checkout.session.completed",
      livemode: false,
      data: { object },
    });
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
    const response = await app.fetch(
      new Request(route, {
        method: "POST",
        body: payload + (tamper ? " " : ""),
        headers: { "stripe-signature": signature, "content-type": "application/json" },
      }),
      {},
    );
    const body = await response.text();
    assert.deepEqual(unexpected, []);
    assert.equal(response.status, expected, body);
  }
  await deliver(400, checkout, true);
  // A valid test signature must still be refused on a production deployment.
  process.env.VERCEL_ENV = "production";
  await deliver(400);
  process.env.VERCEL_ENV = "preview";
  assert.equal((await one("select status from orders")).status, "pending");
  assert.equal(mail.length, 0);
  await deliver(422, { ...checkout, amount_total: 1 });
  await deliver(422, { ...checkout, metadata: { ...checkout.metadata, tenant_id: "2" } });
  assert.equal((await one("select status from tenants")).status, "briefing");
  await db.exec("alter table build_events add constraint queue_outage check(stage <> 'paid')");
  await deliver(500);
  assert.equal((await one("select status from orders")).status, "pending");
  assert.equal(mail.length, 0);
  // The tenant write precedes the order transaction. It cannot prove settlement.
  assert.equal((await one("select status from tenants")).status, "trial");
  assert.equal((await one("select count(*)::int as n from build_events where stage='paid'")).n, 0);
  await db.exec("update tenants set stage='testing', preview_url='https://desk.invalid'");
  await assert.rejects(
    as(db, "service_role", "select start_site_trial(1,$1)", [A]),
    /Paid pilot not confirmed/,
  );
  await db.exec("update tenants set stage='briefing', preview_url=default");
  await db.exec("alter table build_events drop constraint queue_outage");
  await deliver(200);
  await deliver(200);
  assert.equal((await one("select status from orders")).status, "paid");
  assert.deepEqual(await one("select stage,billing,status,trial_ends_at from tenants"), {
    stage: "paid",
    billing: "trial",
    status: "trial",
    trial_ends_at: null,
  });
  assert.equal((await one("select count(*)::int as n from build_events where stage='paid'")).n, 1);
  assert.equal(
    (await one("select count(*)::int as n from funnel_events where event='checkout_done'")).n,
    1,
  );
  assert.equal((await one("select count(*)::int as n from email_log where status='sent'")).n, 1);
  assert.equal(mail.length, 1);
  assert.match(mail[0].text, /1,500/);
  assert.match(mail[0].text, /forecourt\.me\/book/);
  assert.match(mail[0].text, /60 days|60-day/);
  console.log(
    "PASS signed checkout, outage, replay, one receipt, one counter and one captured kickoff email",
  );
  const accept = (user) =>
    as(db, "service_role", "select start_site_trial(1,$1) as deadline", [user]);
  await assert.rejects(accept(A), /not ready/);
  await db.exec("update tenants set stage='testing',preview_url='https://desk.invalid'");
  await assert.rejects(accept(B), /unavailable/);
  const first = (await accept(A)).rows[0].deadline;
  assert.deepEqual((await accept(A)).rows[0].deadline, first);
  assert.deepEqual(
    await one(
      "select count(*)::int as n, bool_and(trial_ends_at - b.created_at = interval '1440 hours') as correct from tenants t join build_events b on b.tenant_id=t.id where b.title='60-day trial started'",
    ),
    { n: 1, correct: true },
  );
  await db.exec(
    "update orders set status='refunded'; update tenants set status='refunded', cancelled_at=now()",
  );
  await deliver(200);
  await assert.rejects(accept(A), /unavailable/);
  assert.equal((await one("select status from tenants")).status, "refunded");
  assert.equal((await one("select status from orders")).status, "refunded");
  assert.equal(mail.length, 1);
  assert.deepEqual(unexpected, []);
  console.log("PASS readiness, owner acceptance, fixed deadline and replay after simulated refund");
} finally {
  await db.close();
}
