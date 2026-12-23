import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ContactPromo } from "@/components/contact-promo";
import { PhotoExample } from "@/components/photo-example";

import { HomeScrollScenes } from "@/components/home-scroll-scenes";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { AfterYouPayStrip } from "@/components/journey/after-you-pay";
import { PLANS, gbpPence } from "@/lib/catalog";
import { HOME_SEO, homeJsonLd, pageHead } from "@/lib/seo";
import { BookDemoButton, DemoTrialBand } from "@/components/demo-trial-cta";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => {
    const seo = pageHead({
      title: HOME_SEO.title,
      description: HOME_SEO.description,
      path: "/",
      ogDescription: HOME_SEO.ogDescription,
    });
    return {
      ...seo,
      links: [
        ...seo.links,
        {
          rel: "preload",
          as: "image",
          type: "image/avif",
          imageSrcSet:
            "/images/desk-768.avif 768w, /images/desk-1280.avif 1280w, /images/desk-1728.avif 1728w",
          imageSizes: "(max-width: 1072px) calc(100vw - 32px), 1024px",
          fetchPriority: "high",
        },
      ],
      scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(homeJsonLd()),
      },
    ],
    };
  },
});

const pieces = [
  {
    n: "01",
    title: "Stock",
    line: "Import a stock spreadsheet to see recorded key locations and days in stock.",
  },
  {
    n: "02",
    title: "Deals",
    line: "Every live order. The profit. What’s still missing before handover.",
  },
  {
    n: "03",
    title: "Locator",
    line: "Factory, boat, compound, or on the yard, so nobody has to guess.",
  },
  {
    n: "04",
    title: "Customers",
    line: "They can see their own car. Fewer “any update?” calls.",
  },
] as const;

const floorGaps = [
  {
    title: "Where the car actually is",
    line: "Factory, boat, compound, yard. Not a status code only one person can read.",
    href: "/for/beside-crm" as const,
    cta: "See how Forecourt sits beside your CRM",
  },
  {
    title: "Where the keys are",
    line: "Cabinet, with PDI, unknown. The host should not have to shout across the showroom.",
    href: "/for/key-locator" as const,
    cta: "See the smart key locator",
  },
  {
    title: "Has it been photographed?",
    line: "On the ramp, in the studio, done. The listing does not wait on a WhatsApp.",
    href: "/for/photo-status" as const,
    cta: "See car photo status",
  },
  {
    title: "The customer already knows",
    line: "They open their order and see the car. The exec is not a switchboard.",
    href: "/for/customer-live-track" as const,
    cta: "See customer live order tracking",
  },
] as const;

const steps = [
  {
    n: "1",
    title: "See it",
    body: "Scroll the showcase on this page. Team, stock, and the customer view, with sample cars.",
    href: "#showcase",
    cta: "Take a look",
  },
  {
    n: "2",
    title: "Start on one site",
    body: `${gbpPence(PLANS.site.trialPence!)} for 60 days. One dealership. If you stay, it comes off the setup. Franchise and group skip the trial.`,
    href: "/pricing",
    cta: "See packages",
  },
  {
    n: "3",
    title: "Go live",
    body: "We load your cars and staff. You get a website, and your team signs in on the iPads, laptops and PCs you already use.",
    href: "/how",
    cta: "How it works",
  },
] as const;

function Home() {
  return (
    <SiteShell>
      <section className="px-4 pb-8 pt-8 text-center sm:px-6 sm:pt-12">
        <p className="rise text-[13px] font-medium tracking-wide text-muted">
          Stock and handovers for UK dealerships
        </p>
        <h1
          className="rise mx-auto mt-5 max-w-3xl text-[2.25rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl"
          style={{ animationDelay: "90ms" }}
        >
          Which cars are still waiting for photos?
        </h1>
        <p
          className="rise mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          style={{ animationDelay: "180ms" }}
        >
          Forecourt gives sales, your showroom host and your vehicle progressor one shared stock list alongside your CRM. Try it below with four sample cars.
        </p>
        <div className="rise mt-9" style={{ animationDelay: "260ms" }}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <BookDemoButton />
            <Link to="/pricing" className="inline-flex min-h-11 items-center gap-1 text-sm underline underline-offset-4">
              See pricing and the {gbpPence(PLANS.site.trialPence!)} pilot <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
        <PhotoExample />
        <div
          className="rise mx-auto mt-14 max-w-5xl overflow-hidden rounded-[2rem] border border-line shadow-soft sm:rounded-[2.5rem]"
          style={{ animationDelay: "340ms" }}
        >
          <picture>
            <source
              type="image/avif"
              srcSet="/images/desk-768.avif 768w, /images/desk-1280.avif 1280w, /images/desk-1728.avif 1728w"
              sizes="(max-width: 1072px) calc(100vw - 32px), 1024px"
            />
            <source
              type="image/webp"
              srcSet="/images/desk-768.webp 768w, /images/desk-1280.webp 1280w, /images/desk-1728.webp 1728w"
              sizes="(max-width: 1072px) calc(100vw - 32px), 1024px"
            />
            <img
              src="/images/desk.jpg"
              srcSet="/images/desk-768.jpg 768w, /images/desk.jpg 1728w"
              sizes="(max-width: 1072px) calc(100vw - 32px), 1024px"
              alt="Forecourt open on a tablet at a sales desk, beside car keys and a deal file"
              width={1728}
              height={1152}
              fetchPriority="high"
              decoding="async"
              className="hero-still aspect-[3/2] h-auto w-full bg-[#141614] object-cover"
            />
          </picture>
        </div>
      </section>

      <HomeScrollScenes />

      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="text-center">
          <p className="text-[13px] font-medium text-muted">Why this isn’t your CRM</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            You already have a system. This sits next to it.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
            Keep your CRM. Start with an Excel or CSV stock export. Your team updates photo progress in Forecourt. Ask us to confirm compatibility before ordering a manufacturer feed.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          {floorGaps.map((g, i) => (
            <Reveal
              key={g.title}
              delay={i * 70}
              className="rounded-[1.75rem] border border-line bg-surface/80 p-6 backdrop-blur-md sm:p-7"
            >
              <h3 className="text-xl font-semibold tracking-tight">{g.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{g.line}</p>
              <Link
                to={g.href}
                className="mt-4 inline-flex min-h-6 items-center gap-1 text-sm font-medium text-fg underline-offset-4 hover:underline"
              >
                {g.cta} <ArrowRight className="size-3.5 shrink-0" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <ContactPromo />

      <section id="what" className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="text-center">
          <p className="text-[13px] font-medium text-muted">What you’re looking at</p>
          <h2 className="mx-auto mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
            One place for the day’s work.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {pieces.map((p, i) => (
            <Reveal
              key={p.title}
              delay={i * 80}
              className="rounded-[1.75rem] border border-line bg-surface p-7 sm:p-8"
            >
              <div className="text-[13px] text-subtle">{p.n}</div>
              <h3 className="mt-8 text-3xl font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{p.line}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-line">
          <picture>
            <source
              type="image/avif"
              srcSet="/images/forecourt-768.avif 768w, /images/forecourt-1280.avif 1280w, /images/forecourt-1792.avif 1792w"
              sizes="(max-width: 1072px) calc(100vw - 32px), 1024px"
            />
            <source
              type="image/webp"
              srcSet="/images/forecourt-768.webp 768w, /images/forecourt-1280.webp 1280w, /images/forecourt-1792.webp 1792w"
              sizes="(max-width: 1072px) calc(100vw - 32px), 1024px"
            />
            <img
              src="/images/forecourt.jpg"
              srcSet="/images/forecourt-768.jpg 768w, /images/forecourt.jpg 1792w"
              sizes="(max-width: 1072px) calc(100vw - 32px), 1024px"
              alt="Two cars parked on a wet dealership forecourt at dusk outside a lit showroom"
              width={1792}
              height={1008}
              loading="lazy"
              decoding="async"
              className="h-72 w-full object-cover sm:h-[28rem]"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent" />
          <p className="absolute bottom-8 left-8 right-8 max-w-md text-2xl font-semibold tracking-tight sm:text-3xl">
            Built for the person standing next to the car.
          </p>
        </div>
      </section>

      <DemoTrialBand id="demo" />

      <section id="start" className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="text-center">
          <p className="text-[13px] font-medium text-muted">Start here</p>
          <h2 className="mx-auto mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Three steps to get started.
          </h2>
        </Reveal>
        <ol className="mt-14 grid gap-4 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.n} className="flex">
              <Reveal
                delay={i * 90}
                className="flex flex-1 flex-col rounded-[1.75rem] border border-line bg-surface p-7"
              >
              <div className="flex size-10 items-center justify-center rounded-full bg-fg text-sm font-semibold text-accent-fg">
                {s.n}
              </div>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{s.body}</p>
              {s.href.startsWith("#") ? (
                <a href={s.href} className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-fg">
                  {s.cta} <ArrowRight className="size-4" />
                </a>
              ) : (
                <Link
                  to={s.href as "/account" | "/how" | "/pricing"}
                  className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-fg"
                >
                  {s.cta} <ArrowRight className="size-4" />
                </Link>
              )}
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-6">
          <AfterYouPayStrip
            primary={
              <Button className="cta-amber rounded-full" asChild>
                <Link to="/pricing">
                  See packages <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
        </Reveal>
      </section>

    </SiteShell>
  );
}
