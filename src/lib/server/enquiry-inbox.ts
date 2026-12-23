import { createServerFn } from "@tanstack/react-start";
import { actor, sbAdmin } from "@/lib/server/staff-actor";

export type Enquiry = {
  id: number;
  created_at: string;
  dealership: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  sites: string;
  role: string;
  message: string;
};

export const enquiryInbox = createServerFn({ method: "POST" })
  .validator((data: { token: string; before?: number }) => {
    if (
      !data ||
      typeof data.token !== "string" ||
      !data.token.trim() ||
      (data.before !== undefined && (!Number.isSafeInteger(data.before) || data.before <= 0))
    )
      throw new Error("Invalid request");
    return data;
  })
  .handler(async ({ data }) => {
    const { team, role } = await actor(data.token);
    if (!team || role !== "owner") throw new Error("Owners only");
    const db = sbAdmin();
    if (!db) throw new Error("Enquiries unavailable");
    let query = db
      .from("enquiries")
      .select("id,created_at,dealership,name,email,phone,topic,sites,role,message")
      .order("id", { ascending: false })
      .limit(11);
    if (data.before !== undefined) query = query.lt("id", data.before);
    const { data: rows, error } = await query;
    if (error || !rows) throw new Error("Enquiries unavailable");
    return { rows: rows.slice(0, 10) as Enquiry[], more: rows.length > 10 };
  });
