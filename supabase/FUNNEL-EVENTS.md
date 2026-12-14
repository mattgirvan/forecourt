# Funnel events (first party)

Held PR on `feat/funnel-events`. Nothing here is live until the SQL is run by hand.

## Set up (needs Matt's ok, it is a schema change)

1. Supabase, Forecourt project `hxodmtmrnpxzkfwhrsjg`, SQL editor: paste `supabase/funnel-events.sql` and run it. Safe to re-run.
2. Nothing else. The code logs quietly and carries on if the table is missing.

The Vercel build does not run files in `supabase/`. It only runs `migrations/` (the app database), and this PR adds nothing there.

## What is counted

| Event | When | Once per |
| --- | --- | --- |
| signup_started | Someone asks for an email sign-in code, and the account was made in the last 10 minutes and has never signed in | user |
| signup_finished | First time the server sees a verified, signed-in, non-staff account (whoAmI, right after sign-in). Accounts older than 30 days are ignored | user |
| checkout_started | A Stripe Checkout page is created for a site (startCheckout) | Stripe session |
| checkout_done | Stripe webhook confirms that checkout is paid. Retries do not double count | Stripe session |
| first_deal_logged | A desk reports its first deal through /api/desk/events | tenant |

Plan change and balance payments are not counted as checkouts. Google and passkey sign-ins do not send a code, so they are not counted as signup_started.

No emails, names or phone numbers are stored.

## First deal needs the desk too

`desk-template/supabase/migrations/0008_first_deal_logged.sql` adds the desk side. The template mirrors the separate `forecourt-desk` repo, so that file must be copied there and applied by hand on each desk project. Until then no desk sends the ping. Desks that already have deals are marked as done without sending, so old desks do not show a false "first deal".

## Weekly counts (read only)

```sql
select * from public.funnel_weekly order by week_starting desc limit 8;
```

Weeks start on Monday, UK time.
