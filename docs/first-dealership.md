# First dealership release

**Decision on 23 December 2026** · Ready for a controlled demonstration and staging review. Keep paid intake closed until the rehearsal below is complete.

This candidate contains a combined snapshot of the eight Forecourt drafts and the Phase 4 changes. Use one integration route. If this candidate ships, reconcile the original drafts as superseded after verifying the shipped tree. Applying the individual PRs as well would duplicate changes. The separate Desk PR is still required. Paid Vercel analytics (#125) is excluded.

| Forecourt draft | Reviewed commit | Original base |
| --- | --- | --- |
| #133 | 34d13e15e3e01f05190f0d28923710bf5ed54f11 | main |
| #134 | 00f215671acaba41519f029c53650016dcfd9f64 | main |
| #135 | d67043603cceb9362b28852fae6fa9fd63d00d20 | main |
| #136 | bf81d265f24059ee9fb908b2237c8191c64a2a32 | main |
| #137 | 1224267c1dfacdfdbf734d070a2ef6ef0d99f229 | main |
| #138 | ebcfdfd9db13afacc81b0d263e62e0e7097efac3 | audit/billing-reconciliation |
| #139 | 078971b1b88d74847aeb59fbae6fdbf574ac9177 | audit/desk-setup-and-order-check |
| #140 | da2fae295f047c304fa7dc202c5845be2f09bd1e | audit/demo-first |

Desk PR [#19](https://github.com/mattgirvan/forecourt-desk/pull/19) at `64021cd20651056f3e58dda1a98573c4a731fc2c` supplies stock import integrity. Promote its reviewed changes to the Desk template separately before generating a customer repository. Confirm both its import behaviour and all 11 migration blob IDs. A schema match alone does not prove the deployed Desk code version.

## Release sequence

1. Record the current production deployment, branch commits and database backup. Use isolated credentials, fictional staff and a separate test calendar. Confirm every service points at the intended environment. The default database URL is production. Set VITE_SUPABASE_URL and its corresponding public key at build time and verify the target before any hosted test. Never reuse production service credentials in a rehearsal. Never run Desk migrations on the control plane or reuse Aberdeen.
2. Test the SQL on an isolated control-plane copy. Apply the existing baseline, including entitlement and verified-sign-in guards, then `supabase/start-site-trial.sql`, `supabase/pilot-receipt.sql`, `supabase/daily-billing.sql`, `supabase/demo-totals.sql` and `supabase/demo-meetings.sql`. Check role grants and the receipt trigger. These files add no historical backfill. A failed receipt rolls back the order status and build queue entry. Tenant entitlement is a separate write, so verify the actual order before provisioning.
3. Inspect Stripe webhook delivery to the deployed Forecourt endpoint `/api/stripe/webhook`. Check checkout.session.completed, checkout.session.expired, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed, invoice.payment_succeeded and invoice.paid. Verify signing secrets and retries with an isolated Stripe sandbox. The production intake guard deliberately blocks preview and test keys. Use a separate isolated test harness for provider tests. Never weaken production checks or run test payments against the shared database.
4. Rehearse a signed checkout, failure and replay, one welcome message to a controlled test inbox, kickoff booking, an interrupted build, re-run, access checks and cancellation. Verify a refund cannot be reversed by a delayed success event. Check Stripe directly when a refund or subscription stop is uncertain. A subscription marked active alone does not prove settlement.
5. Generate one private Desk. Verify its release file and install the 11 migrations in order in a fresh Desk Supabase project. Check pg_net, the Desk event link, staff and site assignments, auth redirects, the Vercel project and DNS. Use synthetic stock to test a price-only reimport and reload. Confirm body, fuel, photo status and key location remain intact. Repeat the access and restore tests on the hosted instance.
6. Deploy the candidate with PILOT_TENANT_IDS unset. Verify that the public demo, booking, sign-in, saved brief, account and owner-only screens work. Check that an unsigned webhook is rejected, a non-owner cannot load reports and no customer can start a charge. Check returned URLs on both forecourt.me and www.forecourt.me.
7. Only after review, nominate a single verified Site file by setting PILOT_TENANT_IDS to its numeric ID in the production forecourt project and redeploy. Verify the owner, one-site plan and signed scope again. Other new subscriptions, Group and Franchise are enquiry-only. Keep the ID available for conversion. This gate affects new Site Checkout only. It does not cancel existing links, invoices, plan changes or subscriptions.

## Owner operating checklist

| Control | Expected behaviour |
| --- | --- |
| DAILY_BILLING_ENABLED=true | Enable on one project only with CRON_SECRET. Review Office → Sites daily. The job runs at 07:15 UTC. Incomplete or stale reports require manual review. Check Stripe invoices separately. |
| DEMO_COUNTS_ENABLED=true | Office Overview shows aggregate page loads, first interactions and clicks. Check tagged links with signed-out test traffic. |
| DEMO_MEETINGS_ENABLED=true | Log confirmed appointments from Cal.com manually using appointment time and source. Mark attended, missed or cancelled after checking the calendar. One row per 15-minute slot. For reschedules cancel the old slot and record the new one. Reuse the row if an identical slot is rebooked. No calendar writes or attendee details. |
| Pilot owner | Confirm the sign-in, dealership stock and agreed roles before starting 60 days. Review unconfirmed pilots daily. A second confirmation must leave the original deadline unchanged. |
| Conversion | £1,500 pilot credit against £4,500 setup leaves £3,000. Monthly Site price is £399. If already live, the first month is due at conversion. Otherwise billing starts on go-live or at the separate 180-day limit. Check the actual Checkout amount before payment. |
| Expiry | Review at days 45, 55 and 60. Check for an already-open discounted link. If there is no conversion, coordinate export and closure under the agreed terms. Access removal and those reminders are manual. |

## Stop and recover

Clear PILOT_TENANT_IDS and redeploy to pause new sales. Review existing open links individually. Keep the webhook endpoint operating so payments already made can still be recorded. Preserve order history, receipts and Stripe references. Check the subscription and invoice before retrying any billing operation. If a build stops before the release record is written, verify the repository owner manually. Do not recreate it under a different name.

For an application rollback, restore the recorded deployment only after checking that its checkout behaviour is safe. Earlier releases may lack the invitation gate. Keep new intake blocked independently if necessary. Disable optional flags and preserve the new tables for review. Compare backups before any database restoration.

## Reproduce locally

Use Node 24 and the locked dependencies. Run `npm test`, `npm run typecheck` and `node scripts/with-app-env.mjs vite build`. In the separate Desk checkout run `npm test` and `npm run build`. The local SQL fixture uses PGlite and simulated auth roles. It does not prove hosted email delivery, DNS, hosted backup restore or live settlement.

## Phase 5 · Repeatable offline rehearsal

From a clean checkout with Node 24 and dependencies installed, run `node scripts/rehearse-pilot.mjs`. The runner builds disposable Vercel output with a fictional database URL and invokes the compiled webhook. It skips the deployment migration command. The fixture uses embedded PostgreSQL with project SQL, stub identities and a limited local REST adapter. It intercepts fetch and checks that the team email goes to a fictional sink. It does not run Stripe Checkout, contact the hosted database, deliver email or book a call.

The fixture signs synthetic Stripe events locally. The fictional session identifier deliberately has the live prefix required by the SQL receipt guard. A real sandbox session has a different prefix and cannot stand in for this test. Keep the production guard unchanged. Verify the actual provider boundary separately in an isolated sandbox.

Expect errors for the rejected amounts, dealership mismatch and forced queue outage. Require exit code 0 and both PASS lines. Stop on unexpected external requests, a second receipt or email, early access acceptance, deadline drift or reopening after a simulated refund.

**Recovery rule** · If the queue fails, the tenant can already say trial while the order is pending. Hold provisioning. Check the matching order, tenant, amount and Stripe session before retrying the original event. After recovery require one paid order, one customer-visible paid stage and one kickoff message. Verify the deadline is still blank until owner acceptance. Never charge the customer again to repair a missing receipt.

**Hosted evidence still required** · Record the isolated project and deployment IDs, sandbox delivery status and retry, test inbox receipt, test calendar confirmation, Desk access, restore result and operator sign-off. Record references only. Keep secrets and personal data out of the release notes.

## Supabase budget and rehearsal · 23 December 2026

Keep Aberdeen separate. Forecourt's trust page promises a separate project per dealership. Office stores orders and accounts. A Desk stores the dealership's stock. Never point a Desk at Office or at another Desk.

| Monthly estimate in USD | Office | Dedicated paying Desks | Aberdeen | Estimate |
| --- | --- | --- | --- | --- |
| Current development | Free | 0 | Free | $0 |
| Separate Forecourt Pro organisation | Micro | 0 | Original Free organisation | $25 |
| First customer | Micro | 1 Micro | Original Free organisation | $35 |
| Upgrade shared organisation instead | Micro | 1 Micro | Micro | $45 |

Assume one $25 Pro subscription with $10 monthly compute credit, about $10 per full month of Micro compute per project, no paid extras, tax or usage overages. Compute is hourly. Recheck the invoice estimate before committing. If Aberdeen needs paid uptime and backups, the shared option may be worth the extra $10. Compare access and ownership before combining environments. Do not move projects or change billing without approval.

1. Run `node --test scripts/pilot-schema.test.mjs` and `node scripts/rehearse-pilot.mjs` locally. The first test installs the pilot subset from scratch and reapplies the five release files. The second exercises the compiled webhook. Both use local PostgreSQL with simulated Auth. Neither proves hosted delivery.
2. Before paying, check project transfer eligibility, current integrations, organisation roles and the backup and rollback plan. Confirm a delivery provider for Supabase Auth and an external test mailbox. Check Confirm email, secure email change, allowed redirects, sender domain and OTP lifetime. Review Supabase advisor warnings, including privileged functions, against intended caller roles.
3. After approval, use a separate Pro organisation for Forecourt if Aberdeen stays Free. Transfer Office only after a verified backup and recovery check. Recheck sign-in, project access, integrations and configuration after any transfer. Moving Office out of Free should release a Free slot. Check the actual quota before using it for an isolated rehearsal. Do not put real dealer records there.
4. For a hosted run use two disposable, empty projects, one Office and one Desk. One can use a freed Free slot. Budget about $0.33 per additional Micro for 24 hours plus usage. Remove temporary resources after recording results and confirming deletion authority. Branch compute is outside the spend cap. Check billing afterwards.
5. Branches rebuild from migration history. At review Office had zero recorded migrations. Never assume a branch has the deployed schema. The local test lists the baseline for the payment subset only. Compare the full deployed schema before a hosted run. Keep external mail, jobs and callbacks isolated. Verify service privileges, RLS, a synthetic owner and denial of access by a second dealer. Test the Desk release separately using its manifest. Do not run the Office baseline on an existing database.
6. Use the sandbox event for delivery and retry evidence. The live-session guard deliberately blocks actual Desk creation and trial acceptance for test sessions. Exercise the disposable Desk separately. Keep live intake closed until the hosted checks, recovery test and production review pass.

[Pricing](https://supabase.com/pricing) · [Compute](https://supabase.com/docs/guides/platform/manage-your-usage/compute) · [Transfer](https://supabase.com/docs/guides/platform/project-transfer) · [Branches](https://supabase.com/docs/guides/deployment/branching) · [Auth email](https://supabase.com/docs/guides/auth/auth-smtp)
