import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

const TITLE = "Customer order tracking | Forecourt";
const DESCRIPTION = "Show customers their latest order information and outstanding paperwork before collection.";

export const Route = createFileRoute("/for/customer-live-track")({
  component: CustomerLiveTrackPage,
  head: () =>
    pageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/for/customer-live-track",
    }),
});

const points = [
  {
    title: "An invitation from your dealership",
    line: "The buyer signs in to view their own car and order.",
  },
  {
    title: "The latest delivery stage",
    line: "Show the most recent update, even when you’re still waiting for a firm collection date.",
  },
  {
    title: "Preparing for collection",
    line: "Customers can check what they need to pay or sign before their appointment.",
  },
  {
    title: "A useful starting point for a call",
    line: "When arrangements change, talk through the revised plan with the customer.",
  },
] as const;

function CustomerLiveTrackPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-4 pt-16 text-center sm:px-6 sm:pt-24">
        <Reveal>
          <p className="text-[13px] font-medium tracking-wide text-muted">Customer live track</p>
          <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Keeping customers informed between order and collection
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            A buyer arranging insurance needs to know when to start the policy.
            Their order page helps them distinguish an estimated arrival from a confirmed appointment.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button className="cta-amber rounded-full" asChild>
              <Link to="/" hash="scene-customer">
                See the customer view <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="secondary" className="rounded-full" asChild>
              <Link to="/for/beside-crm">Using your existing records</Link>
            </Button>
          </div>
        </Reveal>
      </section>

      <ul className="mx-auto mt-12 grid max-w-3xl gap-3 px-4 sm:px-6">
        {points.map((p, i) => (
          <Reveal
            key={p.title}
            delay={i * 60}
            className="rounded-[1.75rem] border border-line bg-surface/80 p-6 text-left backdrop-blur-md sm:p-7"
          >
            <li className="list-none">
              <h2 className="text-xl font-semibold tracking-tight">{p.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.line}</p>
            </li>
          </Reveal>
        ))}
      </ul>

      <section className="mx-auto max-w-3xl px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-20 sm:pb-28">
        <Reveal>
          <p className="text-[13px] font-medium text-muted">Sample order</p>
          <h2 className="mx-auto mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Follow a car on its way to the UK
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
            This walkthrough uses a fictional order to show how the information
            changes as the car travels.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button className="cta-amber rounded-full" asChild>
              <Link to="/" hash="scene-customer">
                See the customer view <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="secondary" className="rounded-full" asChild>
              <Link to="/contact">Contact</Link>
            </Button>
          </div>
        </Reveal>
        <p className="mx-auto mt-14 max-w-md text-center text-[11px] leading-relaxed text-subtle">
          Forecourt is for UK dealerships. For enquiries about a particular vehicle, please contact the selling dealer.
        </p>
      </section>
    </SiteShell>
  );
}
