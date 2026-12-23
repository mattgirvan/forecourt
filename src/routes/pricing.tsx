import { createFileRoute, Link } from "@tanstack/react-router";
import { ContactPromo } from "@/components/contact-promo";
import { Reveal } from "@/components/reveal";
import { SiteShell } from "@/components/site-shell";
import { NewsletterBlock } from "@/components/newsletter-reach";
import { Button } from "@/components/ui/button";
import { AfterYouPayStrip } from "@/components/journey/after-you-pay";
import { PLAN_ORDER, PLANS, gbpPence, setupDuePence } from "@/lib/catalog";
import { DoorsOneLiner } from "@/components/trust/doors-map";
import { SeatMatrix } from "@/components/trust/seat-matrix";
import { LEGAL } from "@/lib/legal";
import { pageHead } from "@/lib/seo";
import { BookDemoButton, DemoTrialBand, TRIAL_START } from "@/components/demo-trial-cta";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () =>
    pageHead({
      title: "Car dealer pricing beside your CRM | Forecourt",
      description:
        "UK motor trade pricing beside your CRM: 60-day site trial, franchise, and group packages for stock, key locator, and customer live track.",
      path: "/pricing",
    }),
});

export function PricingPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal className="text-center">
          <p className="text-[13px] font-medium text-muted">Pricing</p>
          <h1 className="mx-auto mt-4 max-w-2xl text-5xl font-semibold tracking-tight">
            Site, franchise, or group.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted">
            The first Site pilots are by invitation. Book a demo to discuss your stock list. Your 60 days start when you confirm access.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <BookDemoButton />
            <Button variant="secondary" className="rounded-full" asChild>
              <Link to="/account" search={TRIAL_START}>
                Invited? Set up your pilot for {gbpPence(PLANS.site.trialPence!)}
              </Link>
            </Button>
          </div>
        </Reveal>

        <section aria-labelledby="pilot-price" className="mt-10 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <h2 id="pilot-price" className="text-xl font-semibold tracking-tight">What one dealership pays</h2>
          <ol className="my-6 grid gap-5 sm:grid-cols-3">
            {[
              ["60-day pilot", gbpPence(PLANS.site.trialPence!), "Paid before setup. Confirm access, stock and staff roles to start the 60 days."],
              ["If you continue", gbpPence(setupDuePence("site","subscription",true)), "The pilot fee comes off the full setup price if you continue within 60 days."],
              ["Monthly subscription", gbpPence(PLANS.site.monthPence), "Starts at go-live or 180 days after payment, whichever comes first. If already live, the first month is due at conversion."],
            ].map(([title,price,detail])=>(
              <li key={title} className="border-l-2 border-[#edb859] pl-4">
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="my-1 text-3xl font-semibold tracking-tight">{price}</p>
                <p className="text-sm leading-relaxed text-muted">{detail}</p>
              </li>
            ))}
          </ol>
          <p className="border-t border-line pt-4 text-sm text-muted">If you stop after the pilot, the desk closes and there’s no monthly subscription. The pilot fee is non-refundable once setup starts. {LEGAL.vat} <Link className="underline" to="/terms">Read the terms</Link></p>
        </section>

        <div className="mt-16 grid gap-4 text-left lg:grid-cols-3">
          {PLAN_ORDER.map((id) => {
            const t = PLANS[id];
            return (
              <article
                key={t.id}
                className={
                  "flex flex-col rounded-[1.75rem] border border-line p-8 " +
                  (t.trial ? "bg-surface" : "bg-bg")
                }
              >
                <div className="text-[13px] text-muted">{t.tag}</div>
                <div className="mt-3 text-2xl font-semibold tracking-tight">{t.name}</div>
                <div className="mt-8 text-5xl font-semibold tracking-tight">{gbpPence(t.setupPence)}</div>
                <div className="mt-2 text-sm text-muted">
                  setup
                  {t.trialPence ? `, or ${gbpPence(t.trialPence)} for 60 days` : ""}
                </div>
                <div className="mt-1 text-sm text-muted">
                  then {gbpPence(t.monthPence)}
                  {t.perSite ? " / site / month" : " / month"} from go live (180 days after payment at the latest)
                  {t.contractMonths ? `, ${t.contractMonths}-month contract` : ", month to month"}
                </div>
                <p className="mt-6 text-[15px] leading-relaxed text-muted">{t.body}</p>
                <ul className="mt-6 flex-1 space-y-2 text-sm text-muted">
                  {t.includes.map((line) => (
                    <li key={line} className="border-b border-line py-2">
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-subtle">{t.why}</p>
                <div className="mt-8 flex flex-col gap-2">
                  {t.trial && t.trialPence ? (
                    <Button asChild>
                      <Link to="/account" search={{ plan: t.id, billing: "trial" }}>
                        Invited pilot · {gbpPence(t.trialPence)}
                      </Link>
                    </Button>
                  ) : null}
                  <Button variant={t.trial ? "secondary" : "default"} asChild>
                    <Link to="/contact" search={{ topic: t.trial ? "trial" : "group_pricing" }} hash="form">
                      Discuss {t.name}
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        <Reveal className="mt-8">
          <AfterYouPayStrip />
        </Reveal>

        <SwitchingPlans />
      </div>

      <ContactPromo
        eyebrow="Unsure which package"
        title="Group or franchise pricing can need a conversation."
        body="If the cards do not quite fit, send a short note. We will reply from hello@forecourt.me."
      />

      <DemoTrialBand id="pricing-demo" />

      <NewsletterBlock id="pricing-updates" eyebrow="Not ready to pick yet?" title="Hear about pricing changes first." />

      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="mx-auto max-w-2xl text-center">
          <DoorsOneLiner />
          <p className="mt-3 text-sm text-muted">
            Isolation detail:{" "}
            <Link to="/trust" className="text-fg underline-offset-4 hover:underline">
              Trust
            </Link>
            .
          </p>
        </div>

        <div className="mt-16">
          <SeatMatrix />
        </div>

        <p className="mx-auto mt-12 max-w-lg text-center text-sm text-muted">
          Manufacturer ingest on a site is quoted, not bundled.
        </p>
        <p className="mx-auto mt-4 max-w-lg text-center text-xs text-subtle">{LEGAL.vat}</p>
      </div>
    </SiteShell>
  );
}

function SwitchingPlans() {
  const { site, franchise, group } = PLANS;
  const points = [
    `You can move between ${site.name}, ${franchise.name} and ${group.name} at any time from your account.`,
    "Moving to a pricier plan? You pay the difference in setup fee up front. The new price starts the day your change goes live, and the part month is added to your next bill.",
    "Moving to a cheaper plan? The lower price starts at the end of your current billing period. There is no refund on the setup fee.",
    "Adding sites never comes with a setup fee.",
    `A ${site.name} account covers one brand. For more than one brand, you need ${group.name}.`,
  ];
  return (
    <Reveal className="mt-16">
      <section aria-labelledby="switching-plans" className="rounded-[1.75rem] border border-line bg-surface p-6 sm:p-8">
        <h2 id="switching-plans" className="text-2xl font-semibold tracking-tight">
          Switching plans
        </h2>
        <ul className="mt-6 space-y-2 text-[15px] leading-relaxed text-muted">
          {points.map((line) => (
            <li key={line} className="border-b border-line py-2 last:border-b-0">
              {line}
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  );
}
