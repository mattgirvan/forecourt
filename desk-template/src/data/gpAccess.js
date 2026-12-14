/** Who sees GP (0009_gp_privacy.sql). The database enforces it; this drives the screen. */
import { useEffect, useState } from "react";
import { tenant } from "../tenant";
import { gpFor } from "../roles";
import { supabase } from "./supabase";

const NONE = { see: false, edit: false };

/** GP for the signed-in person. Preview (no Supabase) uses tenant.json roleAccess. */
export function useGpAccess(mode, role) {
  const preview = gpFor(role, tenant.roleAccess);
  const [server, setServer] = useState(null);
  useEffect(() => {
    if (mode !== "staff" || !supabase) return;
    let live = true;
    supabase.rpc("my_gp_access").then(({ data, error }) => {
      if (!live) return;
      if (error) {
        // 0009 not applied yet: keep the role default on screen.
        setServer(gpFor(role, null));
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      setServer({ see: Boolean(row?.see_gp), edit: Boolean(row?.edit_gp) });
    });
    return () => {
      live = false;
    };
  }, [mode, role]);
  if (mode === "preview") return preview;
  if (mode !== "staff") return NONE;
  return server || NONE;
}

/** Every role's switch, for Admin. */
export async function loadRoleGp() {
  const { data, error } = await supabase.from("desk_role_access").select("role, see_gp, source, updated_at");
  if (error) throw error;
  return Object.fromEntries((data || []).map((r) => [r.role, { on: Boolean(r.see_gp), source: r.source }]));
}

export async function saveRoleGp(role, on) {
  const { error } = await supabase.rpc("admin_set_role_gp", { p_role: role, p_on: Boolean(on) });
  if (error) throw error;
}
