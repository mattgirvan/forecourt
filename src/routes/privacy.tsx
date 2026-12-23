import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { LEGAL } from "@/lib/legal";
import { SITE } from "@/lib/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () =>
    pageHead({
      title: "Privacy policy | Forecourt",
      description: "What Forecourt holds for UK motor trade car dealer desks, why, and your rights under UK GDPR.",
      path: "/privacy",
    }),
});

function PrivacyPage() {
  return (
    <SiteShell>
      <article className="legal-copy mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="text-[13px] font-medium text-muted">Privacy</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">What we hold, and why.</h1>
        <p className="mt-4 text-sm text-muted">Last updated 16 September 2026. UK GDPR.</p>

        <h2>Who we are</h2>
        <p>
          {LEGAL.who} is the controller for this website ({SITE.domain}) and for the accounts of people who
          buy Forecourt. Inbox <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
        </p>
        <p>
          For a live desk, <strong>you</strong> (the dealership) are the controller of your staff and your
          customers. We are the processor. That relationship is in the <Link to="/dpa">data addendum</Link>.
        </p>

        <h2>What this site collects</h2>
        <ul>
          <li>Email, when you sign in (a code, not a password).</li>
          <li>Dealership name, legal name, phone, domain, people you name, notes you leave.</li>
          <li>Payment details via Stripe. We do not see full card numbers.</li>
          <li>Messages you send us on your account.</li>
          <li>Your email, if you sign up for Forecourt updates. Consent is the basis. We only add you after you confirm, and every email has an unsubscribe link.</li>
          <li>When enabled, we count photo demo page loads, example use and booking link clicks by day, page and broad campaign source. These totals use no visitor IDs or advertising cookies.</li>
          <li>Technical logs Vercel keeps to run the site.</li>
        </ul>
        <p>We do not sell this. We do not run advertising cookies. Sign-in cookies are strictly necessary.</p>

        <h2>The showcase</h2>
        <p>
          The screens shown on this site are fiction (invented names, regs, and VINs) so you can see the
          desk. They are not live stock and are not affiliated with any manufacturer.
        </p>

        <h2>Lawful basis</h2>
        <p>
          Contract, for anyone who starts a package. Legitimate interests, for answering a message from a
          dealer who has not paid yet. Legal obligation, for invoices.
        </p>

        <h2>Emails to dealerships</h2>
        <p>
          We may email business contacts at dealerships to tell them about Forecourt. We only use business
          contact details that are publicly available, and we do this on a legitimate interests basis.
        </p>
        <p>
          You can object or opt out at any time. Just reply to the email, or write to{" "}
          <a href="mailto:hello@forecourt.me">hello@forecourt.me</a>. We keep a suppression list so we do
          not email you again.
        </p>

        <h2>Who else sees it</h2>
        <ul>
          <li>Stripe: payments.</li>
          <li>Supabase: the account database, in a project we control.</li>
          <li>Vercel: hosting.</li>
          <li>Resend / our mailbox: sign-in codes, contact enquiries, newsletter sign-ups (kept in a Resend Audience), and mail from hello@forecourt.me.</li>
        </ul>
        <p>A live desk is a separate database. Other dealers cannot read it. We do not put your book on a shared server with someone else.</p>

        <h2>How long</h2>
        <p>
          Account and invoices: for the life of the contract and then as long as tax law needs. Messages and
          notes: for the life of the account. Sign-in codes: minutes. When a trial dies and you do not
          convert, we take the desk down and delete that copy, except the invoice.
        </p>

        <h2>Your rights</h2>
        <p>
          Access, correction, deletion, restriction, objection, portability, and a complaint to the{" "}
          <a href="https://ico.org.uk" target="_blank" rel="noreferrer">
            ICO
          </a>
          . Email {LEGAL.email}. We will need to check it is you.
        </p>

        <h2>Children</h2>
        <p>Not for anyone under 18. A dealership is a business.</p>
      </article>
    </SiteShell>
  );
}
