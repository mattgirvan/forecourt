import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ContactPromo } from "@/components/contact-promo";
import { Reveal } from "@/components/reveal";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { FEATURES, INGEST, PROVISION, type IngestId } from "@/lib/catalog";
import { DoorsMap } from "@/components/trust/doors-map";
import { HowSteps } from "@/components/how-it-works/how-steps";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/how")({
  component: HowPage,
  head: () =>
    pageHead({
      title: "How to set up Forecourt at your dealership | Forecourt",
      description:
        "Find out how we import your stock, agree staff access and check the setup with your team before you go live.",
      path: "/how",
    }),
});

/** Stage 2 is a picture of the order, not a control. Mix of on and off. */
const ORDER_PREVIEW: Record<string, boolean> = {
  overview: true,
  stock: true,
  locator: true,
  pipeline: true,
  customer: true,
  mind: false,
  forms: true,
  manufacturer: false,
};

const FLOOR = [
  {
    title: "Office / administrator role",
    line: "Check the collection diary before preparing the day’s paperwork.",
  },
  {
    title: "Progressor",
    line: "Plan preparation work around the agreed delivery dates.",
  },
  {
    title: "Month-end",
    line: "Check deliveries by salesperson before finalising the month’s figures.",
  },
] as const;

export function HowPage() {
  const [ingest, setIngest] = useState<IngestId>("manufacturer");
  const chosen = INGEST.find((x) => x.id === ingest) ?? INGEST[0];

  return (
    <SiteShell>
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal className="text-center">
          <p className="text-[13px] font-medium text-muted">How it works</p>
          <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Getting your dealership set up
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted">
            We’ll start by asking how a vehicle gets from your stock list to a customer’s driveway.
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
            That tells us which information to import and who needs to update it.
            Invited dealerships can try the Site plan for 60 days. Franchise and Group have 12-month contracts.
          </p>
          <p className="mx-auto mt-4 max-w-lg text-sm text-muted">
            Explore{" "}
            <Link to="/for/beside-crm" className="text-fg underline-offset-4 hover:underline">
              stock imports
            </Link>
            ,{" "}
            <Link to="/for/key-locator" className="text-fg underline-offset-4 hover:underline">
              key locator
            </Link>
            ,{" "}
            <Link to="/for/photo-status" className="text-fg underline-offset-4 hover:underline">
              photo status
            </Link>
            ,{" "}
            <Link to="/for/customer-live-track" className="text-fg underline-offset-4 hover:underline">
              customer live track
            </Link>
            .
          </p>
        </Reveal>
      </section>

      <HowSteps />

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-24">
        <Reveal className="mt-16">
          <p className="text-[13px] font-medium text-muted">Where you log in</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">Five doors. Not one ambiguous Administrator.</h2>
          <p className="mt-3 max-w-xl text-sm text-muted">
            Your administrator manages staff access. Customers only see their own order, and Forecourt support uses a separate system.
          </p>
          <div className="mt-8">
            <DoorsMap />
          </div>
        </Reveal>

        <ul className="mt-16 space-y-10">
          {PROVISION.map((p, i) => (
            <li key={p.id}>
              <Reveal delay={i * 40}>
                <div className="grid gap-6 rounded-[1.75rem] border border-line bg-surface p-6 sm:p-8 lg:grid-cols-[0.4fr_1fr] lg:items-start">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">{p.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
                  </div>
                  {p.id === "brand" && (
                    <ul className="space-y-2 text-sm text-muted">
                      {[
                        "Logo",
                        "Your colours",
                        "Dealership name",
                        "Showroom phone and sales email",
                        "The web address you want",
                        "Who should have a login",
                      ].map((item) => (
                        <li key={item} className="border-b border-line py-2">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.id === "config" && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {FEATURES.map((f) => {
                          const lit = ORDER_PREVIEW[f.id] ?? f.defaultOn;
                          return (
                            <span
                              key={f.id}
                              className={cn(
                                "inline-flex h-9 items-center rounded-full px-3 text-xs",
                                lit ? "bg-fg text-accent-fg" : "bg-elevated text-muted",
                              )}
                            >
                              {f.label}
                            </span>
                          );
                        })}
                      </div>
                      <p className="max-w-sm text-sm text-muted">
                        Choose the features your team needs when you place your order.
                      </p>
                    </div>
                  )}
                  {p.id === "data" && (
                    <p className="text-sm leading-relaxed text-muted">
                      Your cars stay yours. Nobody else can see them. A group still gets a database
                      per site unless you are explicitly on the group contract.
                    </p>
                  )}
                  {p.id === "ingest" && (
                    <div>
                      <div className="flex flex-wrap gap-1.5">
                        {INGEST.map((x) => (
                          <button
                            key={x.id}
                            type="button"
                            onClick={() => setIngest(x.id)}
                            className={cn(
                              "h-9 rounded-full px-3 text-xs transition-colors",
                              ingest === x.id ? "bg-fg text-accent-fg" : "bg-elevated text-muted",
                            )}
                          >
                            {x.label}
                          </button>
                        ))}
                      </div>
                      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{chosen.blurb}</p>
                    </div>
                  )}
                  {p.id === "ship" && (
                    <p className="text-sm leading-relaxed text-muted">
                      Your own web address. Staff get a code to sign in. Then you’re live. Monthly
                      billing starts here for a subscription, not at the first conversation.
                    </p>
                  )}
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <Reveal>
          <p className="text-[13px] font-medium text-muted">Who uses it</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Who needs access?
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
            A sales manager might need to review margins while a progressor needs to see collection dates.
            We’ll agree permissions with you during setup.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {FLOOR.map((f) => (
            <article key={f.title} className="rounded-[1.5rem] border border-line bg-surface p-6">
              <h3 className="text-xl font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.line}</p>
            </article>
          ))}
        </div>
      </section>

      <ContactPromo
        eyebrow="Planning your setup"
        title="Tell us how your branches work together"
        body="If your sites share stock or staff, we can talk through the options before you choose a plan."
      />

      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight">Have a look first.</h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
            The homepage walks through team, stock, and the customer view with sample cars. Two
            minutes of scrolling, no sign-up.
          </p>
        </Reveal>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/account" search={{ plan: "site", billing: "trial" }}>
              Set up an invited pilot
            </Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link to="/pricing">See packages</Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}