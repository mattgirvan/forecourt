// Exercise the compiled enquiry endpoint without delivering any real messages.
import assert from "node:assert/strict";
assert.equal(process.env.VITE_SUPABASE_URL, "https://rehearsal.invalid");
Object.assign(process.env, {
  VERCEL: "1",
  VERCEL_ENV: "preview",
  RESEND_API_KEY: "re_fixture",
  SUPABASE_SERVICE_ROLE_KEY: "offline",
});
const calls = [],
  unexpected = [];
let fail = "";
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const mail = request.url === "https://api.resend.com/emails";
  if (
    request.method !== "POST" ||
    (!mail && !request.url.startsWith("https://rehearsal.invalid/rest/v1/enquiries"))
  ) {
    unexpected.push(new URL(request.url).hostname);
    throw Error("External request blocked");
  }
  const channel = mail ? "email" : "database";
  const data = await request.json();
  calls.push({ channel, data });
  if (fail === "both" || fail === channel)
    return Response.json({ message: "Simulated failure" }, { status: 400 });
  return mail ? Response.json({ id: "captured" }) : new Response(null, { status: 201 });
};
const { default: app } = await import("../.vercel/output/functions/__server.func/index.mjs");
const enquiry = {
  name: "Fictional Owner",
  email: "Owner@fiction.example",
  dealership: "Fictional Motors",
  topic: "demo",
  message: "Please arrange a demo.",
};
async function submit(changes = {}) {
  calls.length = 0;
  const response = await app.fetch(
    new Request("https://rehearsal.invalid/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...enquiry, ...changes }),
    }),
    {},
  );
  assert.deepEqual(unexpected, []);
  const body = await response.json();
  assert.equal(body.ok === true, response.status === 200);
  return response.status;
}
assert.equal(await submit({ email: "invalid" }), 400);
assert.equal(calls.length, 0);
assert.equal(await submit({ website: "spam" }), 200);
assert.equal(calls.length, 0);
for (fail of ["", "email", "database", "both"]) {
  assert.equal(await submit(), fail === "both" ? 503 : 200);
  assert.equal(calls.length, 2);
  const row = calls.find((c) => c.channel === "database").data;
  assert.deepEqual(
    [row.topic, row.role, row.sites, row.email],
    ["demo", "", "", "owner@fiction.example"],
  );
  assert.match(calls.find((c) => c.channel === "email").data.subject, /Arrange a demo/);
}
fail = "";
assert.equal(await submit({ topic: "group_pricing", role: "ops", sites: "6+" }), 200);
assert.equal(await submit(), 429);
assert.equal(calls.length, 0);
console.log("PASS valid, invalid and spam enquiries, partial and total outages, rate limit");
