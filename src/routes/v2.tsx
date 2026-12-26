import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BookDemoButton } from "@/components/demo-trial-cta";
import { Reveal } from "@/components/reveal";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import {
  ComparisonSection,
  CustomerViewAfterMock,
  CustomerViewBeforeMock,
  DayReviewAfterMock,
  DayReviewBeforeMock,
  MobileAfterMock,
  MobileBeforeMock,
  SpotlightAfterMock,
  SpotlightBeforeMock,
  WorkspaceAfterMock,
  WorkspaceBeforeMock,
} from "@/components/v2-comparison-cards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/v2")({
  component: V2Page,
  head: () =>
    pageHead({
      title: "Forecourt v2 | What changed for UK dealerships",
      description:
        "Compare Forecourt v1 and v2 side by side: a calmer workspace in light and dark modes, Day Review handover cards, Vehicle Spotlight, Customer View, and a proper mobile layout.",
      path: "/v2",
    }),
});

const chapters = [
  { href: "#workspace", label: "1. Workspace" },
  { href: "#day-review", label: "2. Day Review" },
  { href: "#vehicle-spotlight", label: "3. Vehicle Spotlight" },
  { href: "#customer-view", label: "4. Customer View" },
  { href: "#mobile", label: "5. Mobile" },
] as const;

export function V2Page() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16">
        {/* Hero */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#d9a24b]/35 bg-[#d9a24b]/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d9a24b]">
            Forecourt v2
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
            Same dealership jobs. Calmer, faster screens.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">
            Forecourt v2 keeps the same stock, prep, key and handover jobs, but rebuilds every screen so a salesperson or manager can read what matters in two seconds, in bright showroom sun or late-afternoon glare.
          </p>
          <p className="mx-auto mt-4 inline-flex items-center rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12.5px] text-muted">
            Running internally now. Public sample demo desk gets v2 next.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <BookDemoButton />
            <Button variant="secondary" className="rounded-full" asChild>
              <Link to="/pricing">
                See pricing and the £1,500 pilot
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>

          {/* Quick jump pills */}
          <nav
            aria-label="v2 changes"
            className="mt-8 flex flex-wrap justify-center gap-2"
          >
            {chapters.map((c) => (
              <a
                key={c.href}
                href={c.href}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface/80 px-3.5 text-[12.5px] font-medium text-muted transition-colors hover:border-[#d9a24b]/40 hover:text-fg motion-reduce:transition-none"
              >
                {c.label}
              </a>
            ))}
          </nav>
        </Reveal>

        {/* Five Before (v1) vs After (v2) comparisons */}
        <div className="mt-10 sm:mt-14">
          <ComparisonSection
            id="workspace"
            index="01"
            eyebrow="Workspace"
            title="Calm workspace with light and dark surfaces"
            summary="v1 stacked menus across the top of a dark-only screen. v2 moves navigation into a fixed left icon rail, adds a warm cream light mode for bright showrooms alongside low-glare dark mode, and leads with a clear monthly handover ring."
            beforeNote="Flat dark-only cards"
            afterNote="88px rail · Light & dark modes"
            before={<WorkspaceBeforeMock />}
            after={<WorkspaceAfterMock />}
          />

          <ComparisonSection
            id="day-review"
            index="02"
            eyebrow="Day Review"
            title="Day Review handover cards with live readiness checks"
            summary="Instead of ringing valet, checking the key board, and asking about plates right before a customer walks through the door, Day Review puts the collection time, countdown, and all four checks on one card."
            beforeNote="Chasing across separate tabs"
            afterNote="Clock + 4 readiness checks in one glance"
            before={<DayReviewBeforeMock />}
            after={<DayReviewAfterMock />}
          />

          <ComparisonSection
            id="vehicle-spotlight"
            index="03"
            eyebrow="Vehicle Spotlight"
            title="A clear spotlight stage for every car in stock"
            summary="Spreadsheet rows make every vehicle look the same. v2 opens each car onto a clean Vehicle Spotlight stage with its plate, trim, price, bay, key hook, and prep status laid out cleanly."
            beforeNote="Static text rows"
            afterNote="23px Spotlight stage + key & prep pills"
            before={<SpotlightBeforeMock />}
            after={<SpotlightAfterMock />}
          />

          <ComparisonSection
            id="customer-view"
            index="04"
            eyebrow="Customer View"
            title="A calm customer view for handover day"
            summary="Plain status lines still leave buyers ringing reception to check if their car is ready. v2 gives each buyer a calm customer view showing their salesperson, collection time, and a clear three-step handover track."
            beforeNote="Text-only order status"
            afterNote="Prepared, Ready, Handover day track"
            before={<CustomerViewBeforeMock />}
            after={<CustomerViewAfterMock />}
          />

          <ComparisonSection
            id="mobile"
            index="05"
            eyebrow="Mobile"
            title="Built for a thumb on the forecourt"
            summary="Salespeople, valet staff, and managers check orders while walking the yard. v2 replaces squeezed desktop tables with a five-tab bottom bar, 44px tap targets, and slide-up quick update sheets."
            beforeNote="Squeezed desktop table"
            afterNote="Bottom nav rail + slide-up quick sheet"
            before={<MobileBeforeMock />}
            after={<MobileAfterMock />}
          />
        </div>

        {/* Bottom CTA strip */}
        <section className="mt-6 rounded-[28px] border border-line bg-surface/90 px-6 py-9 text-center sm:px-10 sm:py-11">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#d9a24b]">
            See it in action
          </p>
          <h2 className="mx-auto mt-2 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Want a quick look at Forecourt for your dealership?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            Shown with Kestrel Motor Group sample data. Running internally now, with the public demo desk moving to v2 next.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <BookDemoButton />
            <Button variant="secondary" className="rounded-full" asChild>
              <Link to="/how">
                Read how Forecourt works
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
