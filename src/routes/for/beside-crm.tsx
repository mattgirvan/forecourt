import { createFileRoute } from "@tanstack/react-router";
import { PhrasePage } from "@/components/for/phrase-page";
import { pageHead } from "@/lib/seo";

const TITLE = "Stock imports and dealership systems | Forecourt";
const DESCRIPTION = "See what you can import from a dealership stock file and what to check before arranging a manufacturer feed.";

export const Route = createFileRoute("/for/beside-crm")({
  component: BesideCrmPage,
  head: () =>
    pageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/for/beside-crm",
    }),
});

function BesideCrmPage() {
  return (
    <PhrasePage
      eyebrow="Stock imports"
      h1="Start with the stock file you already use"
      lead="For a first conversation, the column headings are enough. Please leave out customer details and vehicle identifiers."
      points={[
        { title: "What can we bring across?", line: "We’ll look at the Excel or CSV export with you and confirm which fields match the stock list." },
        { title: "What will staff update?", line: "Agree where your team will record preparation work and who will maintain those details." },
        { title: "Can we use a manufacturer feed?", line: "Let us know the brand and system. We’ll confirm compatibility and costs before you commit." },
      ]}
      ctaLabel="Book a 15-minute demo"
      links={[
        { to: "/how", label: "How it works" },
        { to: "/pricing", label: "Pricing" },
      ]}
    />
  );
}
