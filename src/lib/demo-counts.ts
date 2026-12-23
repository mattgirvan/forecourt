export const channels = ["linkedin", "facebook", "instagram", "intro", "other"] as const;
export const pages = ["home", "photos"] as const;
export const events = ["view", "try", "booking_click"] as const;
export type DemoCount = { channel: typeof channels[number]; page: typeof pages[number]; action: typeof events[number] };

export function campaignSource(query: string): DemoCount["channel"] | null {
  const raw = new URLSearchParams(query).get("utm_source")?.toLowerCase();
  if (raw === "staff") return null;
  return channels.find(c => c === raw) ?? "other";
}

export function validCount(d: DemoCount) {
  return !!d && channels.includes(d.channel) && pages.includes(d.page) && events.includes(d.action);
}

export function summarise(rows: (DemoCount & { hits: number })[]) {
  return channels.flatMap(channel => pages.map(page => {
    const totals = { channel, page, view: 0, try: 0, booking_click: 0 };
    for (const row of rows) {
      if (row.page === page && row.channel === channel && validCount(row)) totals[row.action] += Number(row.hits);
    }
    return totals;
  })).filter(r => r.view || r.try || r.booking_click);
}
