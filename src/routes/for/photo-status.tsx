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
      eyebrow="Photo status"
      h1="Photo status the floor can trust"
      lead="Listing waiting on a WhatsApp photo thread again? Forecourt shows photo status on the floor, on the ramp, in the studio, done, so stock does not stall."
      points={[
        {
          title: "On the ramp, in the studio, done",
          line: "The floor sees photo status without opening a chat thread.",
        },
        {
          title: "Beside your CRM",
          line: "Your stock book stays where it is. Photo progress sits on the desk next to it.",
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
