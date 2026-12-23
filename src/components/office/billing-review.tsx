import { useState } from "react";
import { Button } from "@/components/ui/button";
import { checkBilling } from "@/lib/server/billing-review-api";
import { formatUkDateTime } from "@/lib/uk-date";

export function BillingReview({ token, tenantId }: { token: string; tenantId: number }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [review, setReview] = useState<{ notes: string[]; at: string } | null>(null);
  async function check() {
    setBusy(true);
    setReview(null);
    setFailed(false);
    try {
      setReview(await checkBilling({ data: { token, tenantId } }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mb-4 border-b border-line-strong pb-4 text-sm">
      <Button type="button" variant="secondary" disabled={busy} onClick={() => void check()}>
        {busy ? "Checking…" : "Check billing against Stripe"}
      </Button>
      <p className="mt-2 text-muted">Checks the subscription and pending checkouts. No charges or emails.</p>
      <div aria-live="polite">
        {failed && <p role="alert">Could not check billing. Verify the file in Stripe before taking action.</p>}
        {review && <>
          <p className="mt-3 font-medium">Checked {formatUkDateTime(review.at)}</p>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            {review.notes.map(note => <li key={note}>{note}</li>)}
          </ul>
        </>}
      </div>
    </div>
  );
}
