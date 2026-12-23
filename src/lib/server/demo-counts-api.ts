import { createServerFn } from "@tanstack/react-start";
import { actor, sbAdmin } from "@/lib/server/staff-actor";
import { env } from "@/lib/env.server";
import { summarise, validCount, type DemoCount } from "@/lib/demo-counts";

export const countDemo = createServerFn({ method: "POST" })
  .validator((d: DemoCount) => d)
  .handler(async ({ data }) => {
    if (!validCount(data) || env("DEMO_COUNTS_ENABLED") !== "true") return;
    const sb = sbAdmin();
    if (!sb) return;
    const { error } = await sb.rpc("count_demo", { p_channel: data.channel, p_page: data.page, p_action: data.action });
    if (error) console.warn("Demo tally unavailable");
  });

export const demoReport = createServerFn({ method: "POST" })
  .validator((d: { token: string }) => d)
  .handler(async ({ data }) => {
    const { team, role } = await actor(data.token);
    if (!team || role !== "owner") throw new Error("Owners only");
    if (env("DEMO_COUNTS_ENABLED") !== "true") return null;
    const sb = sbAdmin();
    if (!sb) throw new Error("Demo totals unavailable");
    const from = new Date(Date.now() - 27 * 86400000).toISOString().slice(0, 10);
    const { data: rows, count } = await sb.from("demo_totals").select("page,channel,action,hits", { count: "exact" }).gte("day", from);
    if (!rows || count !== rows.length) throw new Error("Demo totals incomplete");
    return summarise(rows);
  });
