import { createFileRoute } from "@tanstack/react-router";
import { PhrasePage } from "@/components/for/phrase-page";
import { pageHead } from "@/lib/seo";

const TITLE = "Car dealer photo status beside your CRM | Forecourt";
const DESCRIPTION =
  "Car dealer photo status beside your CRM for UK motor trade stock. See on the ramp, in the studio, or done without chasing WhatsApp.";

export const Route = createFileRoute("/for/photo-status")({
  component: PhotoStatusPage,
  head: () =>
    pageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/for/photo-status",
    }),
});

function PhotoStatusPage() {
  return (
    <PhrasePage
      photoDemo
      eyebrow="Photo status"
      h1="Which cars still need photos?"
      lead="Start with your stock spreadsheet. Filter the list to see what is waiting for photographs and update each car as it moves through preparation."
      points={[
        {
          title: "On the ramp, in the studio, done",
          line: "A progressor can mark a vehicle as on the ramp. When photography is complete, an authorised team member marks it done.",
        },
        {
          title: "Beside your CRM",
          line: "Photo status tracks preparation. Your team still publishes the advert and checks it is live.",
        },
      ]}
      ctaLabel="Book a 15-minute demo"
      links={[
        { to: "/for/beside-crm", label: "Beside your CRM" },
        { to: "/pricing", label: "Pricing" },
      ]}
    />
  );
}
