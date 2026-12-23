import { createFileRoute } from "@tanstack/react-router";
import { PhrasePage } from "@/components/for/phrase-page";
import { pageHead } from "@/lib/seo";

const TITLE = "Dealership photography list | Forecourt";
const DESCRIPTION = "Try a sample stock list and mark a vehicle as photographed.";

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
      eyebrow="Photographing used stock"
      h1="Planning the next shoot"
      lead="Filter the list to see which cars still need pictures. Try changing one of the four examples below."
      points={[
        { title: "Before the photographer arrives", line: "Check which cars are still in preparation and decide which to bring round first." },
        { title: "After the shoot", line: "Mark the car as photographed. Your team still needs to upload the pictures and check the published advert." },
      ]}
      ctaLabel="Book a 15-minute demo"
      links={[
        { to: "/for/beside-crm", label: "Using your existing records" },
        { to: "/pricing", label: "Pricing" },
      ]}
    />
  );
}
