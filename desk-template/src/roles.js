/** Keep in step with forecourt/src/lib/roles.ts — this app cannot import the marketing site. */

/** Matt trial seats (Chief + Atlas): sales, management, host, progressor — not admin/accounts. */
export const TRIAL_ROLES = ["sales", "management", "host", "progressor"];

/**
 * `gp` is only the default for "See GP and margins". The dealer can change it
 * per role (Forecourt account page, or Admin in the desk), stored in
 * desk_role_access (0009). Defaults match forecourt/src/lib/role-grid.ts:
 * management and principal on, everyone else off.
 */
export const ROLES = {
  sales: {
    label: "Sales exec",
    trial: true,
    tabs: ["overview", "stock", "locator", "pipeline", "customer", "mind"],
    gp: false,
    editStock: true,
    editDeals: true,
    ownBook: true,
  },
  management: {
    label: "Sales manager",
    trial: true,
    tabs: ["overview", "stock", "locator", "pipeline", "customer", "mind"],
    gp: true,
    editStock: true,
    editDeals: true,
    ownBook: false,
  },
  progressor: {
    label: "Progressor",
    trial: true,
    tabs: ["stock", "locator", "pipeline"],
    gp: false,
    editStock: true,
    editDeals: false,
    ownBook: false,
  },
  host: {
    label: "Host",
    trial: true,
    tabs: ["customer", "locator"],
    gp: false,
    editStock: false,
    editDeals: false,
    ownBook: false,
  },
  admin: {
    label: "Admin",
    trial: false,
    tabs: ["overview", "pipeline"],
    gp: false,
    editStock: false,
    editDeals: false,
    ownBook: false,
  },
  accounts: {
    label: "Accounts",
    trial: false,
    tabs: ["overview"],
    gp: false,
    editStock: false,
    editDeals: false,
    ownBook: false,
  },
  principal: {
    label: "Principal",
    trial: false,
    tabs: ["overview", "stock", "locator", "pipeline", "customer", "mind"],
    gp: true,
    editStock: false,
    editDeals: false,
    ownBook: false,
  },
};

export function roleOf(id) {
  const pack = ROLES[id] || ROLES.sales;
  return {
    ...pack,
    edit: Boolean(pack.editStock || pack.editDeals),
  };
}

export function normaliseStaff(staff) {
  if (!Array.isArray(staff) || staff.length === 0) {
    return [{ name: "Preview", email: "", role: "management", site: "Main" }];
  }
  return staff.map((s) =>
    typeof s === "string"
      ? { name: s, email: s, role: "sales", site: "Main" }
      : {
          name: s.name || s.email || "Staff",
          email: s.email || "",
          role: ROLES[s.role] ? s.role : "sales",
          site: s.site || (Array.isArray(s.sites) && s.sites[0]) || "Main",
          // Several sites per person, and the explicit All sites option (off by default).
          sites: Array.isArray(s.sites) ? s.sites : s.site ? [s.site] : undefined,
          allSites: s.allSites === true,
          franchise: s.franchise,
        },
  );
}

/** Roles this plan has (PROVISION.md, step 3). */
export function planRoles(plan) {
  const p = String(plan || "").toLowerCase();
  if (p === "trial") return TRIAL_ROLES;
  const all = Object.keys(ROLES);
  return p === "group" ? all : all.filter((r) => r !== "principal");
}

/**
 * GP for a role. `access` is the Forecourt shape { role: { gp: boolean } },
 * only changed switches present. Seeing GP comes from the switch; editing it
 * also needs a role that edits deals.
 */
export function gpFor(roleId, access) {
  const pack = ROLES[roleId];
  if (!pack) return { see: false, edit: false };
  const o = access && typeof access === "object" ? access[roleId]?.gp : undefined;
  const see = typeof o === "boolean" ? o : Boolean(pack.gp);
  return { see, edit: see && Boolean(pack.editDeals) };
}

/** Deal gaps to show. "GP" is a GP fact, so roles without GP never see it. */
export function visibleMissing(missing, showGp) {
  const list = Array.isArray(missing) ? missing : [];
  return showGp ? list : list.filter((m) => m !== "GP");
}
