import { createServerFn } from "@tanstack/react-start";
import { actor, sbAdmin } from "@/lib/server/staff-actor";
import { channels, type DemoCount } from "@/lib/demo-counts";
import { env } from "@/lib/env.server";

type Outcome = "confirmed" | "attended" | "missed" | "cancelled";
export type Meeting = { slot: string; channel: DemoCount["channel"]; outcome: Outcome };
type Request = { token: string; change?: Meeting & { previous: Outcome | null } };

export const demoMeetings = createServerFn({ method: "POST" })
  .validator((data: Request) => data)
  .handler(async ({ data }) => {
    const { team, role } = await actor(data.token);
    if (!team || role !== "owner") throw new Error("Owners only");
    if (env("DEMO_MEETINGS_ENABLED") !== "true") return null;
    const db = sbAdmin();
    if (!db) throw new Error("Storage unavailable");
    const change = data.change;
    if (change) {
      const { slot, channel, outcome, previous } = change;
      const at = Date.parse(slot);
      const states = ["confirmed","attended","missed","cancelled"];
      if (!Number.isFinite(at) || at % 60000 !== 0 || !channels.includes(channel) || !states.includes(outcome) ||
        (previous === null ? outcome !== "confirmed" : !states.includes(previous)) ||
        (outcome === "attended" && at > Date.now()) || (outcome === "missed" && at + 900000 > Date.now())) {
        throw new Error("Invalid meeting");
      }
      const row = { slot: new Date(at).toISOString(), channel, outcome, recorded_at: new Date().toISOString() };
      const save = previous === null ? db.from("demo_meetings").insert(row)
        : db.from("demo_meetings").update(row).eq("slot", row.slot).eq("outcome", previous);
      const { data: done, error } = await save.select("slot").maybeSingle();
      if (!done || error) throw new Error("Refresh and check the booking");
    }
    const { data: rows, error } = await db.from("demo_meetings").select("slot,channel,outcome")
      .gte("slot", new Date(Date.now()-28*86400000).toISOString()).order("slot").limit(101);
    if (error || !rows) throw new Error("Could not read demo log");
    return rows as Meeting[];
  });
