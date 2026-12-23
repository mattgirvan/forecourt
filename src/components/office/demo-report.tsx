import { useEffect, useState } from "react";
import { demoReport } from "@/lib/server/demo-counts-api";

export function DemoReport({ token }: { token: string }) {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof demoReport>> | "error">(null);
  useEffect(() => {
    let active = true;
    void demoReport({ data: { token } }).then(r => { if (active) setRows(r); })
      .catch(() => { if (active) setRows("error"); });
    return () => { active = false; };
  }, [token]);
  if (!rows) return null;
  return <section className="mt-6 rounded-xl border border-line p-5 text-sm">
    <h2 className="font-semibold">Photo demo · last 28 days including today (UTC)</h2>
    <p className="my-2 text-muted">Page loads, first status change per load and booking link clicks. Repeat visits count. Confirm attendance separately.</p>
    {rows === "error" ? "Counts unavailable." : !rows.length ? "No activity recorded." :
      <div className="overflow-x-auto"><table className="w-full text-right">
        <thead><tr><th className="text-left">Source / page</th><th>Views</th><th>Tries</th><th>Clicks</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.channel + r.page} className="border-t border-line">
          <th className="py-2 text-left font-normal">{r.channel} / {r.page}</th>
          <td>{r.view}</td><td>{r.try}</td><td>{r.booking_click}</td></tr>)}</tbody>
      </table></div>}
  </section>;
}
