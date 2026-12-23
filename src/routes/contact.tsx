import { createFileRoute, Link } from "@tanstack/react-router";
import { BookDemoButton } from "@/components/demo-trial-cta";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { SiteShell } from "@/components/site-shell";
import { SITE } from "@/lib/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  validateSearch: (raw: Record<string, unknown>): { topic?: "demo" | "trial" | "group_pricing" } =>
    raw.topic === "demo" || raw.topic === "trial" || raw.topic === "group_pricing" ? { topic: raw.topic } : {},
  component: ContactPage,
  head: () =>
    pageHead({
      title: "Contact Forecourt | Car dealer and motor trade",
      description:
        "Arrange a 15-minute demonstration with Matt or email hello@forecourt.me about a pilot, stock imports or group pricing.",
      path: "/contact",
    }),
});

function ContactPage() {
  const { topic } = Route.useSearch();
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <Reveal className="text-center">
          <p className="text-[13px] font-medium text-muted">Contact</p>
          <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Talk to Forecourt
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted">
            Tell me what you’d like to see and I’ll spend the 15 minutes on that. I’ll bring a few sample orders, so you won’t need to send me any customer details.
          </p>
          <BookDemoButton className="mt-5" />
          <p className="mt-5 text-sm text-muted">
            Can’t find a time? Send a message below or call{" "}
            <a href={`tel:${SITE.phoneE164}`} className="text-fg underline">{SITE.phone}</a>.
          </p>
          <Link to="/pricing" className="mt-3 inline-block text-sm underline">See pricing</Link>
        </Reveal>

        <div className="relative mt-7">
          <ContactForm key={topic} initialTopic={topic} />
        </div>
      </section>
    </SiteShell>
  );
}
