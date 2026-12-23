import { useEffect, useState } from "react";

const stages = ["Waiting", "On the ramp", "In the studio", "Done"] as const;
const examples = [
  { car: "Grey estate", age: 12, stage: 0 },
  { car: "Blue hatchback", age: 8, stage: 1 },
  { car: "White SUV", age: 6, stage: 2 },
  { car: "Red saloon", age: 4, stage: 3 },
];

/** Local illustration only. No desk connection or dealer data. */
export function PhotoExample() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [rows, setRows] = useState(examples);
  const [waiting, setWaiting] = useState(false);
  const [notice, setNotice] = useState("");
  const count = rows.filter(row => row.stage === 0).length;
  return (
    <section aria-label="Photo status example" className="mx-auto mt-8 max-w-2xl rounded-3xl border border-line bg-surface p-4 text-left sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Try the photo list</h2>
        <button type="button" disabled={!ready} className="min-h-11 text-sm max-sm:mr-11 underline underline-offset-4"
          onClick={() => { setRows(examples); setWaiting(false); setNotice("Example reset."); }}>
          Reset example
        </button>
      </div>
      <p className="text-sm text-muted">Sample cars only. Change a status to see the waiting count update.</p>
      <div className="my-3 flex flex-wrap gap-2">
        {[false, true].map(filter => (
          <button key={String(filter)} type="button" disabled={!ready} aria-pressed={filter === waiting}
            className={"min-h-11 rounded-full border px-4 text-sm " + (filter === waiting ? "border-transparent bg-[#edb859] text-black" : "border-line")}
            onClick={() => setWaiting(filter)}>
            {filter ? "Waiting (" + count + ")" : "All cars (" + rows.length + ")"}
          </button>
        ))}
      </div>
      <ul>
        {rows.map((row, index) => waiting && row.stage !== 0 ? null : (
          <li key={row.car} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3">
            <div><div className="font-medium">{row.car}</div>
              <div className="text-sm text-muted">{row.age} days in stock</div>
            </div>
            <select disabled={!ready} className="min-h-11 max-w-full rounded-xl max-sm:mr-11 border border-line bg-bg px-3 text-sm text-fg"
              aria-label={"Photo status for " + row.car} value={row.stage}
              onChange={event => {
                const stage = Number(event.target.value);
                setRows(old => old.map((item, i) => i === index ? { ...item, stage } : item));
                setNotice(row.car + " · " + stages[stage] + ". Example only.");
                if (waiting && stage !== 0) setWaiting(false);
              }}>
              {stages.map((label, i) => <option key={label} value={i}>{label}</option>)}
            </select>
          </li>
        ))}
      </ul>
      {waiting && !count && <p>No cars waiting for photos.</p>}
      <p role="status" className="text-sm text-muted">{notice}</p>
    </section>
  );
}
