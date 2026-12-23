import { useEffect, useState } from "react";
import { channels, type DemoCount } from "@/lib/demo-counts";
import { demoMeetings, type Meeting } from "@/lib/server/demo-meetings";
import { formatUkDateTime } from "@/lib/uk-date";
import { Button } from "@/components/ui/button";

export function DemoMeetings({ token }: { token: string }) {
  const [rows, setRows] = useState<Meeting[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [slot, setSlot] = useState("");
  const [channel, setChannel] = useState<DemoCount["channel"]>("other");
  useEffect(() => {
    let active = true;
    void demoMeetings({ data: { token } }).then(r => { if (active) setRows(r); })
      .catch(() => { if (active) setMessage("Demo log unavailable. Refresh to retry."); });
    return () => { active = false; };
  }, [token]);
  async function save(change?: Meeting & { previous: Meeting["outcome"] | null }) {
    setBusy(true);
    try {
      const latest = await demoMeetings({ data: { token, change } });
      setRows(latest);
      setMessage(latest && change ? "Demo log updated." : "");
      if (change?.previous === null) setSlot("");
    } catch {
      setMessage("Could not confirm the update. Refresh and check for a duplicate slot or a future outcome.");
    } finally { setBusy(false); }
  }
  if (!rows) return message ? <p role="alert">{message}</p> : null;
  return <section className="mt-6 space-y-3 rounded-xl border border-line p-5 text-sm">
    <h2 className="font-semibold">Demo attendance</h2>
    <p>Record only confirmed Cal.com appointments. Changes here do not alter your calendar or notify guests.</p>
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => {
      e.preventDefault();
      void save({ slot: new Date(slot).toISOString(), channel, outcome: "confirmed", previous: null });
    }}>
      <label>Start in device time ({Intl.DateTimeFormat().resolvedOptions().timeZone})
        <input type="datetime-local" required className="block max-w-full rounded border border-line bg-bg p-2"
          value={slot} onChange={e => setSlot(e.target.value)} /></label>
      <label>Source<select className="block rounded border border-line bg-bg p-2" value={channel}
        onChange={e => setChannel(e.target.value as DemoCount["channel"])}>
        {channels.map(c => <option key={c}>{c}</option>)}</select></label>
      <Button type="submit" disabled={busy || !slot}>Record booking</Button>
      <Button type="button" variant="secondary" disabled={busy} onClick={() => void save()}>Refresh</Button>
    </form>
    <p role="status">{message}</p>
    <p>Past 28 days and upcoming · {rows.filter(r=>r.outcome==="attended").length} attended · {rows.filter(r=>r.outcome==="missed").length} missed</p>
    {rows.length > 100 && <p role="alert">Partial list. Only the first 101 appointments are shown.</p>}
    {rows.map(r => <div key={r.slot} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-2">
      <span>{formatUkDateTime(r.slot)} UK · {r.channel}</span>
      <select aria-label={"Outcome for " + formatUkDateTime(r.slot)} className="rounded border border-line bg-bg p-2"
        value={r.outcome} disabled={busy}
        onChange={e => void save({ ...r, outcome: e.target.value as Meeting["outcome"], previous: r.outcome })}>
        <option value="confirmed">Confirmed</option><option value="attended">Attended</option>
        <option value="missed">Missed</option><option value="cancelled">Cancelled</option>
      </select>
    </div>)}
  </section>;
}
