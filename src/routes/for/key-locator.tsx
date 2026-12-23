import { createFileRoute } from "@tanstack/react-router";
import { PhrasePage } from "@/components/for/phrase-page";
import { pageHead } from "@/lib/seo";

const TITLE = "Vehicle and key locations | Forecourt";
const DESCRIPTION = "Record where a vehicle and its keys were left when it moved between departments.";

export const Route = createFileRoute("/for/key-locator")({
  component: KeyLocatorPage,
  head: () =>
    pageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/for/key-locator",
    }),
});

function KeyLocatorPage() {
  return (
    <PhrasePage
      eyebrow="Vehicle movements"
      h1="Before you book a test drive"
      lead="A car can be on site and still be in the workshop. Check the last recorded location when arranging a viewing."
      points={[
        { title: "When you move a car", line: "Update the vehicle record with its new location. You can also record where you left the keys." },
        { title: "When a colleague takes over", line: "They can check the latest entry on the stock list. It’s a staff record, so it’s only as current as the last update." },
      ]}
      ctaLabel="Book a 15-minute demo"
      links={[
        { to: "/for/beside-crm", label: "Using your existing records" },
        { to: "/how", label: "How it works" },
      ]}
    />
  );
}
