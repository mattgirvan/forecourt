/**
 * Brand rules for the tenant pack. A brand is a franchise the desk wears:
 * the primary `franchise` plus any extra entries in `franchises`.
 *
 * The plan comes from tenant.json `plan` ("trial" | "site" | "franchise" | "group").
 * Franchise is one brand with many sites, so it has one brand like Site.
 * Missing or unknown means "site", the strictest paid plan, so a pack
 * without a plan can never carry more than one brand by accident.
 */
export const BRAND_LIMIT_MESSAGE = "A Site account has one brand. Upgrade to Group to add more.";
export const FRANCHISE_BRAND_LIMIT_MESSAGE = "A Franchise account has one brand. Upgrade to Group to add more.";

/** The one brand message for this pack's plan. */
export function brandLimitMessage(t) {
  return tenantPlan(t) === "franchise" ? FRANCHISE_BRAND_LIMIT_MESSAGE : BRAND_LIMIT_MESSAGE;
}

const PLANS = new Set(["trial", "site", "franchise", "group"]);

export function tenantPlan(t) {
  const p = String(t?.plan || "").toLowerCase();
  return PLANS.has(p) ? p : "site";
}

/** Distinct brand ids: primary franchise first, then extras. */
export function brandIds(t) {
  const ids = [];
  const add = (f) => {
    const id = String(f?.id || f?.word || "").trim().toLowerCase();
    if (id && !ids.includes(id)) ids.push(id);
  };
  add(t?.franchise);
  for (const f of Array.isArray(t?.franchises) ? t.franchises : []) add(f);
  return ids;
}

export function maxBrands(t) {
  return tenantPlan(t) === "group" ? Infinity : 1;
}

/** Can this pack take one more brand? */
export function canAddBrand(t) {
  return brandIds(t).length < maxBrands(t);
}

/** null when the pack is fine, otherwise the friendly message. */
export function checkBrands(t) {
  return brandIds(t).length > maxBrands(t) ? brandLimitMessage(t) : null;
}

/**
 * Add a brand to a pack, refusing a second brand unless the plan is Group.
 * Returns { ok: true, tenant } with a new object, or { ok: false, message }.
 */
export function addBrand(t, brand) {
  const id = String(brand?.id || brand?.word || "").trim().toLowerCase();
  if (id && brandIds(t).includes(id)) return { ok: true, tenant: t };
  if (!canAddBrand(t)) return { ok: false, message: brandLimitMessage(t) };
  return { ok: true, tenant: { ...t, franchises: [...(Array.isArray(t?.franchises) ? t.franchises : []), brand] } };
}
