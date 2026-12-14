import { isBillingKind, isPlanId } from "../catalog.ts";

/**
 * Keeps the plan a dealer picked on the pricing page through sign-in.
 *
 * Pricing links go to /account?plan=...&billing=.... Signed out, /account
 * shows a sign-in wall that leads to /login. The wall passes the account
 * address as a "next" param, and /login sends the dealer back there after
 * the code is checked.
 *
 * Only /account with known plan and billing values is ever accepted, so
 * "next" can never send anyone to another site or another page.
 */

export const RETURN_KEY = "fc.signin.next";

type Choice = { plan?: string; billing?: string };

/** The account address to come back to, built only from known values. */
export function accountReturnPath(choice: Choice): string {
  const q = new URLSearchParams();
  if (isPlanId(choice.plan)) q.set("plan", choice.plan);
  if (isBillingKind(choice.billing)) q.set("billing", choice.billing);
  const s = q.toString();
  return s ? `/account?${s}` : "/account";
}

/**
 * The sign-in search for the account wall. Empty when no plan was chosen,
 * so a plain visit to /account still leads to a plain /login.
 */
export function signInSearchFor(choice: Choice): { next?: string } {
  const path = accountReturnPath(choice);
  return path === "/account" ? {} : { next: path };
}

/**
 * Checks a "next" value. Returns the cleaned /account address, or null when
 * it is anything else: another site, a protocol-relative //host, a
 * backslash, an encoded path, another page, or unknown plan/billing values.
 */
export function safeReturnPath(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 200) return null;
  // Plain characters only: no backslash, no percent escapes, no spaces or controls.
  if (!/^[A-Za-z0-9\-._~/?=&]*$/.test(raw)) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  const q = raw.indexOf("?");
  const path = q === -1 ? raw : raw.slice(0, q);
  if (path !== "/account") return null;
  const params = new URLSearchParams(q === -1 ? "" : raw.slice(q + 1));
  for (const key of new Set(params.keys())) {
    if (key !== "plan" && key !== "billing") return null;
    if (params.getAll(key).length > 1) return null;
  }
  const plan = params.get("plan");
  const billing = params.get("billing");
  if (plan !== null && !isPlanId(plan)) return null;
  if (billing !== null && !isBillingKind(billing)) return null;
  return accountReturnPath({ plan: plan ?? undefined, billing: billing ?? undefined });
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function store(): Store | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * The address to return to after sign-in. Reads "next" from the /login
 * address and remembers it for this tab, so a round trip that comes back
 * without it (Google) still finds it. Falls back to /account.
 */
export function returnPathForSignIn(search: string, s: Store | null = store()): string {
  const fromUrl = safeReturnPath(new URLSearchParams(search).get("next"));
  if (fromUrl) {
    try {
      s?.setItem(RETURN_KEY, fromUrl);
    } catch {
      /* storage blocked: the URL still carries it for the code flow */
    }
    return fromUrl;
  }
  // The saved address is only used when this load is a return from Google
  // (?code=) or from the email link (?token_hash=). A plain visit to /login
  // later in the same tab starts fresh.
  const q = new URLSearchParams(search);
  const returning = q.has("code") || q.has("token_hash") || q.has("token");
  if (returning) {
    try {
      const saved = safeReturnPath(s?.getItem(RETURN_KEY));
      if (saved) return saved;
    } catch {
      /* ignore */
    }
  }
  return "/account";
}

/** Forget the saved address once it has been used. */
export function clearReturnPath(s: Store | null = store()): void {
  try {
    s?.removeItem(RETURN_KEY);
  } catch {
    /* ignore */
  }
}

/** Splits a checked return address into the search for /account. */
export function accountSearchFrom(path: string): {
  plan?: "site" | "franchise" | "group";
  billing?: "trial" | "subscription";
} {
  const safe = safeReturnPath(path) ?? "/account";
  const params = new URLSearchParams(safe.split("?")[1] ?? "");
  const out: { plan?: "site" | "franchise" | "group"; billing?: "trial" | "subscription" } = {};
  const plan = params.get("plan");
  const billing = params.get("billing");
  if (isPlanId(plan)) out.plan = plan;
  if (isBillingKind(billing)) out.billing = billing;
  return out;
}
