import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLANS, gbpPence } from "@/lib/catalog";

/**
 * Public booking page for the 15 minute demo, Cal.com event type 8290810,
 * "Forecourt: 15 minute look". Keep /book reserved for post-purchase kickoff.
 */
export const DEMO_BOOKING_URL = "https://cal.com/matthew-girvan-i3mfm7/forecourt-15-minute-look";

/** Where the trial starts: the account page with the Site 60-day trial picked. */
export const TRIAL_START = { plan: "site", billing: "trial" } as const;

const trialPrice = gbpPence(PLANS.site.trialPence!);

/** "Book a 15 minute demo": opens the booking page in a new tab. */
export function BookDemoButton({ className }: { className?: string }) {
  return (
    <Button className={"cta-amber rounded-full " + (className ?? "")} asChild>
      <a
        href={DEMO_BOOKING_URL}
        target="_blank"
        rel="noopener"
        aria-label="Book a 15 minute demo (opens the booking page in a new tab)"
      >
        <CalendarDays aria-hidden className="size-4" />
        Book a 15 minute demo
      </a>
    </Button>
  );
}

/** Trial button. The trial is paid, so the price is on the button. */
export function StartTrialButton() {
  return (
    <Button variant="secondary" className="rounded-full" asChild>
      <Link to="/account" search={TRIAL_START}>
        Invited pilot · {trialPrice} <ArrowRight aria-hidden className="size-4" />
      </Link>
    </Button>
  );
}

/** The two calls to action side by side, wrapping on phones. */
export function DemoTrialButtons({ className }: { className?: string }) {
  return (
    <div className={"flex flex-wrap justify-center gap-3 " + (className ?? "")}>
      <BookDemoButton />
      <StartTrialButton />
    </div>
  );
}

/** Honest note under the buttons: what the trial costs and what it covers. */
export function TrialNote({ className }: { className?: string }) {
  return (
    <p className={"mx-auto max-w-md text-[13px] leading-relaxed text-muted " + (className ?? "")}>
      The pilot is by invitation for one dealership. {trialPrice} for 60 days, and it comes off the setup if you stay.
    </p>
  );
}

/** Closing band for the homepage and pricing page. */
export function DemoTrialBand({ id }: { id?: string }) {
  return (
    <section id={id} className="px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-3xl rounded-[1.75rem] border border-line bg-surface/90 px-6 py-9 text-center sm:px-9">
        <p className="text-[13px] font-medium text-muted">A walkthrough with sample stock</p>
        <h2 className="mx-auto mt-2 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
          From missing keys to a car ready for photos
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">In 15 minutes, we’ll find a car, check who has the keys and update its photo status. No account or stock upload needed.</p>
        <DemoTrialButtons className="mt-6" />
        <Link to="/contact" search={{ topic: "demo" }} hash="form" className="mt-4 inline-block text-sm underline underline-offset-4">Ask for another time</Link>
        <TrialNote className="mt-4" />
      </div>
    </section>
  );
}
