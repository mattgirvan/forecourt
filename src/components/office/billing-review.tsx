import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { checkBilling, lastBillingReport } from "@/lib/server/billing-review-api";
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

export function DailyBilling({ token }: { token: string }) {
  const [state, setState] = useState<Awaited<ReturnType<typeof lastBillingReport>> | "loading" | "error">("loading");
  useEffect(() => {
    let current = true;
    setState("loading");
    void lastBillingReport({ data: { token } }).then(r => { if (current) setState(r); })
      .catch(() => { if (current) setState("error"); });
    return () => { current = false; };
  }, [token]);
  return <section className="mb-6 rounded-xl border border-line-strong p-5 text-sm">
    <h2 className="mb-2 font-semibold">Daily Stripe check</h2>
    {state === "loading" ? "Checking for a report…" : state === "error" ? "Report unavailable. Use the check on each file."
      : !state ? "No daily report yet." : <>
        {(state.report.incomplete || Date.now() - Date.parse(state.at) > 30 * 3600000) &&
          <p role="alert" className="font-semibold">Incomplete or outdated report. Verify billing manually.</p>}
        <p>{formatUkDateTime(state.at)} · {state.report.checked} records checked · {state.report.issues.length} to review · {state.report.failures} failed lookups</p>
        <ul className="mt-3 space-y-2">{state.report.issues.map(({ file, note }, i) =>
          <li key={i}>{file && <a className="underline" href={`/office?id=${file}`}>File #{file}</a>} {note}</li>)}</ul>
        <p className="mt-3 text-muted">Checks linked subscriptions and pending checkouts. Verify invoice payments separately.</p>
      </>}
  </section>;
}
