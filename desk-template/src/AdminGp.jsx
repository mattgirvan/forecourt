import { useEffect, useState } from "react";
import { tenant } from "./tenant";
import { ROLES, gpFor, planRoles } from "./roles";
import { supabase } from "./data/supabase";
import { loadRoleGp, saveRoleGp } from "./data/gpAccess";

/** Admin: "See GP and margins" per role. The same switch as the Forecourt account page. */
export function AdminGp() {
  const roles = planRoles(tenant.plan);
  const [access, setAccess] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    if (supabase) {
      loadRoleGp()
        .then(setAccess)
        .catch(() => {
          setAccess({});
          setMsg("GP switches need the 0009 database update on this desk. Until then each role uses its default.");
        });
    } else {
      setAccess(Object.fromEntries(roles.map((r) => [r, { on: gpFor(r, tenant.roleAccess).see, source: "default" }])));
    }
  }, []);

  async function flip(role, on) {
    setMsg("");
    setBusy(role);
    try {
      if (supabase) await saveRoleGp(role, on);
      setAccess((a) => ({ ...a, [role]: { on, source: "desk" } }));
      setMsg(`${ROLES[role].label}: GP ${on ? "on" : "off"}. It takes effect next time they open the desk.`);
    } catch {
      setMsg("Could not save. Only management, admin or principal can change this.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="admin-sites" data-testid="admin-gp" style={{ marginTop: 24 }}>
      <h2 style={{ margin: "4px 0 6px" }}>Who sees GP</h2>
      <p className="faint" style={{ marginTop: 0 }}>
        See GP and margins, per role. This is the same switch as on your Forecourt account page, and the latest change from either place wins. When it is off for a role, the figures are never sent to their screen, not just hidden.
      </p>
      {msg && <p className="admin-msg">{msg}</p>}
      {!access ? (
        <p className="faint">Loading…</p>
      ) : (
        <div className="admin-sites-row">
          {roles.map((r) => {
            const on = access[r] ? access[r].on : gpFor(r, null).see;
            return (
              <label key={r} className={"chip" + (on ? " on" : "")} title={access[r]?.source === "forecourt" ? "Set on your Forecourt account page" : ""}>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={busy === r}
                  data-testid={`gp-${r}`}
                  onChange={(e) => flip(r, e.target.checked)}
                />
                {ROLES[r].label}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
