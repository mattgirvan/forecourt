import { deskInstallStep, deskPreviewCheck } from "./desk-install.ts";
import { BRANDS, type BrandId } from "@/lib/brands";
import { SITE } from "@/lib/site";
import { multiBrand, shapeGaps } from "@/lib/plan-shape";
import { FEATURES, INGEST, defaultFeaturesFor, normalizeBilling, normalizePlan, type BillingKind, type PlanId } from "@/lib/catalog";

/**
 * Internal build stages, in order. Staff move a site through these on the
 * order desk. Customers never see these labels: they see the six customer
 * steps in `src/lib/journey.ts` ("Brief" and "Pack" both stay internal).
 * `customer` is the customer-facing line, written to match the journey.
 *
 * "testing" sits between preview and live. tenants.stage is free text with no
 * check constraint (supabase/build.sql), so adding a value needs no SQL.
 */
export const BUILD_STAGES = [
  {
    id: "paid",
    label: "Paid",
    n: "01",
    customer: "We have your order. Next, book your kickoff call.",
    staff: "Money in. Open the file and start the pack.",
  },
  {
    id: "brief",
    label: "Brief",
    n: "02",
    customer: "Your kickoff call: 30 minutes on a video call to agree who uses it, your branding and how your stock comes in.",
    staff: "Book the call. Colours, people, domain, ingest.",
  },
  {
    id: "pack",
    label: "Pack",
    n: "03",
    customer: "We are setting up your desk with your name, colours, staff and stock.",
    staff: "Fill tenant.json. This is the product, not App.jsx.",
  },
  {
    id: "build",
    label: "Build",
    n: "04",
    customer: "We are setting up your desk on a database kept separate from every other dealership.",
    staff: "Repo + tenant.json are automated. Still: new Supabase, Vercel. Never clone Aberdeen.",
  },
  {
    id: "preview",
    label: "Preview",
    n: "05",
    customer: "Your preview is ready. Try it with your team and tell us what to change.",
    staff: "Preview URL. Not on their domain yet.",
  },
  {
    id: "testing",
    label: "Testing",
    n: "06",
    customer: "Your team is using it on real days while we tidy up anything that needs it.",
    staff: "Their team on it for real. Fix what they find. Get the DNS record in.",
  },
  {
    id: "live",
    label: "Live",
    n: "07",
    customer: "Your desk is live. Your team signs in with a code.",
    staff: "Domain live. Logins sent. Monthly billing starts. Done.",
  },
] as const;

export type BuildStage = (typeof BUILD_STAGES)[number]["id"];

export function isBuildStage(v: unknown): v is BuildStage {
  return BUILD_STAGES.some((s) => s.id === v);
}

export function stageIndex(id: string | null | undefined) {
  const i = BUILD_STAGES.findIndex((s) => s.id === id);
  return i < 0 ? -1 : i;
}

export function stageMeta(id: string | null | undefined) {
  if (!id || id === "briefing") {
    return { id: "briefing" as const, label: "Not started", n: "00", customer: "", staff: "" };
  }
  return BUILD_STAGES.find((s) => s.id === id) ?? BUILD_STAGES[0];
}

export type PackStaff = {
  name: string;
  email: string;
  role: string;
  site: string;
  franchise?: string;
};

export type TenantPack = {
  slug: string;
  name: string;
  legal: string;
  groupMark: string;
  phone: string;
  email: string;
  domain: string;
  sites: string[];
  franchise: {
    id: string;
    word: string;
    label: string;
    accent: string;
    glow: string;
    ink: string;
  };
  franchises: { id: string; word: string; sites?: string[] }[];
  ingest: string;
  features: Record<string, boolean>;
  staff: PackStaff[];
  seedDemo: false;
  brief: {
    logoReady: boolean;
    meetingPreference: string;
    customerNotes: string;
    /** Optional https or data URL — Phase 1 commits to public/brand/ when set. */
    logoUrl?: string;
  };
};

export function emptyPack(): TenantPack {
  return {
    slug: "site",
    name: "",
    legal: "",
    groupMark: "",
    phone: "",
    email: "",
    domain: "",
    sites: ["Main"],
    franchise: {
      id: "independent",
      word: "INDEPENDENT",
      label: "Independent",
      accent: "#D9A24B",
      glow: "rgba(217, 162, 75, 0.36)",
      ink: "#20160A",
    },
    franchises: [],
    ingest: "excel",
    features: defaultFeaturesFor("site", "trial"),
    staff: [],
    seedDemo: false,
    brief: { logoReady: false, meetingPreference: "", customerNotes: "" },
  };
}

export function applyBrand(pack: TenantPack, id: string): TenantPack {
  const b = (BRANDS as Record<string, (typeof BRANDS)[BrandId]>)[id];
  if (!b) {
    return {
      ...pack,
      franchise: { ...emptyPack().franchise },
    };
  }
  return {
    ...pack,
    franchise: { id: b.id, word: b.word, label: b.label, accent: b.accent, glow: b.glow, ink: b.ink },
  };
}

/** Every brand on the pack: the main one (desk colours) first, then the rest (Group only). */
export function brandsOf(pack: TenantPack): string[] {
  return [...new Set([pack.franchise.id, ...(pack.franchises ?? []).map((f) => f.id)].filter(Boolean))];
}

/**
 * Brand picker. Site and Franchise: one brand, picking replaces it.
 * Group: chips toggle; the first brand sets the desk colours.
 */
export function pickBrand(pack: TenantPack, id: string, plan: PlanId): TenantPack {
  if (!multiBrand(plan)) return { ...applyBrand(pack, id), franchises: [] };
  // The empty pack starts on Independent, which counts as nothing picked yet for a group.
  const untouched = pack.franchise.id === "independent" && (pack.franchises ?? []).length === 0;
  const cur = untouched ? [] : brandsOf(pack);
  const next = cur.includes(id) ? cur.filter((b) => b !== id) : [...cur, id];
  const [main, ...rest] = next;
  const word = (b: string) => (BRANDS as Record<string, { word: string }>)[b]?.word ?? b.toUpperCase();
  return {
    ...applyBrand(pack, main ?? "independent"),
    franchises: rest.map((b) => ({ id: b, word: word(b), sites: (pack.franchises ?? []).find((f) => f.id === b)?.sites })),
  };
}

export function parseSites(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw !== "string") return ["Main"];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    /* comma list */
  }
  const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
  return parts.length ? parts : ["Main"];
}

export function parseStaff(raw: unknown): PackStaff[] {
  if (Array.isArray(raw)) {
    return raw.map((row) => {
      if (typeof row === "string") return { name: "", email: row, role: "sales", site: "Main" };
      const r = row as PackStaff;
      return {
        name: r.name ?? "",
        email: r.email ?? "",
        role: r.role ?? "sales",
        site: r.site ?? "Main",
        franchise: r.franchise,
      };
    });
  }
  if (typeof raw === "string") {
    try {
      return parseStaff(JSON.parse(raw));
    } catch {
      return [];
    }
  }
  return [];
}

export function packFromTenant(t: {
  slug?: string | null;
  name?: string | null;
  legal?: string | null;
  group_name?: string | null;
  phone?: string | null;
  email?: string | null;
  domain?: string | null;
  sites?: string | null;
  features?: string | null;
  ingest?: string | null;
  plan?: string | null;
  billing?: string | null;
  staff_json?: string | null;
  principal_name?: string | null;
  pack_json?: string | null;
}): TenantPack {
  if (t.pack_json) {
    try {
      const parsed = JSON.parse(t.pack_json) as Partial<TenantPack>;
      if (parsed && parsed.name) return { ...emptyPack(), ...parsed, seedDemo: false, brief: { ...emptyPack().brief, ...parsed.brief } };
    } catch {
      /* fall through */
    }
  }
  const plan = normalizePlan(t.plan);
  const billing = normalizeBilling(plan, t.billing) as BillingKind;
  let features: Record<string, boolean> = defaultFeaturesFor(plan, billing);
  try {
    if (t.features) features = { ...features, ...(JSON.parse(t.features) as Record<string, boolean>) };
  } catch {
    /* keep */
  }
  const sites = parseSites(t.sites);
  const staff = parseStaff(t.staff_json);
  if (t.principal_name && !staff.some((s) => s.role === "principal" || s.role === "management")) {
    staff.unshift({ name: t.principal_name, email: t.email ?? "", role: plan === "group" ? "principal" : "management", site: sites[0] ?? "Main" });
  }
  const mark = (t.group_name || t.name || "FC")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return {
    ...emptyPack(),
    slug: t.slug || "site",
    name: t.name || "",
    legal: t.legal || "",
    groupMark: mark,
    phone: t.phone || "",
    email: t.email || "",
    domain: t.domain || "",
    sites,
    ingest: t.ingest || "excel",
    features,
    staff,
    seedDemo: false,
  };
}

export function tenantJson(pack: TenantPack) {
  const { brief: _b, ...rest } = pack;
  return rest;
}

/** Atlas glass tips — keep copy exact. */
export const PACK_GAP_TIPS = {
  domain: "Add the web address for your desk.",
  logo: "Add your logo (SVG or PNG).",
  franchise: "Pick your brand colours.",
  staff: "Add at least one person to the desk.",
  name: "Add your site name.",
  legal: "Add the legal entity name.",
  contact: "Add a phone number and inbox.",
  sites: "Add at least one site.",
  sitesGroup: "Add two or more sites for a group.",
  ingest: "Choose how stock will come in.",
  staffRoles: "Staff on a trial need a trial role (sales, management, host, or progressor).",
} as const;

export const PACK_GAPS_SUMMARY = "Add a web address and at least one person to the desk before we can build.";
export const PACK_READY_HELPER = "Pack looks ready. Send it when you want us to build.";

const TRIAL_ROLE_IDS = new Set(["sales", "management", "host", "progressor"]);

export function packGaps(
  pack: TenantPack,
  plan: PlanId = "site",
  billing: BillingKind = "subscription",
): string[] {
  const gaps: string[] = [];
  if (!pack.name.trim()) gaps.push(PACK_GAP_TIPS.name);
  if (!pack.domain.trim()) gaps.push(PACK_GAP_TIPS.domain);
  if (!pack.legal.trim()) gaps.push(PACK_GAP_TIPS.legal);
  if (!pack.phone.trim() || !pack.email.includes("@")) gaps.push(PACK_GAP_TIPS.contact);
  const sites = pack.sites.map((s) => s.trim()).filter(Boolean);
  if (sites.length === 0) gaps.push(PACK_GAP_TIPS.sites);
  if (plan === "group" && sites.length < 2) gaps.push(PACK_GAP_TIPS.sitesGroup);
  if (!pack.franchise.word.trim() || !pack.franchise.accent) gaps.push(PACK_GAP_TIPS.franchise);
  if (!pack.brief.logoReady) gaps.push(PACK_GAP_TIPS.logo);
  const staffOk = pack.staff.filter((s) => s.email.includes("@"));
  if (staffOk.length === 0) gaps.push(PACK_GAP_TIPS.staff);
  const trial = plan === "site" && billing === "trial";
  if (trial && staffOk.some((s) => !TRIAL_ROLE_IDS.has(s.role))) {
    gaps.push(PACK_GAP_TIPS.staffRoles);
  }
  if (!INGEST.some((i) => i.id === pack.ingest)) gaps.push(PACK_GAP_TIPS.ingest);
  // Plan shape (PR 9): Site one site and one brand, Franchise one brand, Group two or more brands.
  for (const g of shapeGaps(plan, sites, brandsOf(pack))) if (!gaps.includes(g)) gaps.push(g);
  return gaps;
}

/** Glass tip under the button: one tip, or the multi-gap summary. */
export function packGapsTip(gaps: string[]): string | null {
  if (gaps.length === 0) return null;
  if (gaps.length === 1) return gaps[0]!;
  return PACK_GAPS_SUMMARY;
}

/** Office pack hint (Atlas QA): live and specific; null hides it. tokenConfigured null = still checking. */
export const PACK_HINTS = {
  domain: "Add a web address before we can build.",
  staff: "Add at least one person to the desk before we can build.",
  token: "We'll unlock this once the build token is set.",
} as const;

export function packHint(pack: TenantPack, tokenConfigured: boolean | null): string | null {
  const out: string[] = [];
  if (!pack.domain.trim()) out.push(PACK_HINTS.domain);
  if (!pack.staff.some((s) => s.name.trim() && s.email.includes("@"))) out.push(PACK_HINTS.staff);
  if (out.length === 0 && tokenConfigured === false) out.push(PACK_HINTS.token);
  return out.length ? out.join(" ") : null;
}

/** Ready line only. While gaps remain the live packHint is the one hint (Atlas QA: no generic second hint). */
export function packGapsHelper(gaps: string[]): string | null {
  return gaps.length === 0 ? PACK_READY_HELPER : null;
}

export function brandOptions() {
  return (Object.keys(BRANDS) as BrandId[]).map((id) => {
    const b = BRANDS[id];
    return { id, label: b.label, word: b.word, accent: b.accent, glow: b.glow, ink: b.ink };
  });
}

export function featureList() {
  return FEATURES;
}

export function buildBriefMarkdown(pack: TenantPack, extras: { plan: string; billing: string; tenantId: number }) {
  const json = JSON.stringify(tenantJson(pack), null, 2);
  return `# Build ${pack.name}

Never clone Aberdeen. Template is mattgirvan/forecourt-desk.
Repo: desk-${pack.slug}
Plan: ${extras.plan} · ${extras.billing}
Control-plane tenant: ${extras.tenantId}

## Pack

\`\`\`json
${json}
\`\`\`

## Phase 1 (automated)

Forecourt creates private \`mattgirvan/desk-${pack.slug}\` from the template and writes \`tenant.json\` (and logo under \`public/brand/\` when a URL is on the pack).

## Still do by hand (Phase 2+)

1. Create a new Supabase project \`forecourt-${pack.slug}\` only after checking for an existing project for this order. Stop on a name conflict. Never reuse another dealership or the Forecourt office database.
2. ${deskInstallStep} No sites backfill on a new desk.
3. Configure sign-in email delivery, the site URL and allowed redirects for the preview and approved domain.
4. Link Vercel to \`mattgirvan/desk-${pack.slug}\` with this project's credentials. Custom domain \`${pack.domain || "desk.…"}\`.
5. ${deskPreviewCheck} Record the preview URL on the order. Wait for owner acceptance before starting the trial.
`;
}


/** Day-one dealer checklist — status stubs OK; never invent Done without a real signal. */
export const GO_LIVE_STEPS = [
  {
    id: "brand",
    label: "Brand pack received",
    waiting: "We're applying your logo and brand colours.",
    cta: null as string | null,
  },
  {
    id: "domain",
    label: "Your web address is live",
    waiting: "Usually a day or two after DNS.",
    cta: "Copy what to send IT",
  },
  {
    id: "staff",
    label: "First staff signed in",
    waiting: "Send a login to your sales lead.",
    cta: "Invite staff",
  },
  {
    id: "stock",
    label: "First stock list uploaded",
    waiting: "Excel by VIN, the same sheet you already use.",
    cta: "How to upload",
  },
  {
    id: "customer",
    label: "First customer link sent",
    waiting: "Optional, when you're ready.",
    cta: "See customer view",
  },
] as const;

export type GoLiveStepId = (typeof GO_LIVE_STEPS)[number]["id"];
export type GoLiveStatus = "done" | "current" | "upcoming";

export const GO_LIVE_DNS_BLURB =
  "Ask IT to CNAME your desk host (for example desk.yourdealer.co.uk) to the target we email after build. Keep their usual TTL. Tell us when the record is in. We finish the certificate and switch you over.";

export function goLiveFooter() {
  return `We email you as your desk moves on to each step. Questions: ${SITE.email}`;
}

export function goLiveStatuses(
  pack: TenantPack,
  stage: string | null | undefined,
): Record<GoLiveStepId, GoLiveStatus> {
  const brandDone = Boolean(pack.brief.logoReady && pack.franchise.accent);
  const domainDone = stage === "live";
  // No control-plane telemetry yet for staff login / stock / customer glass — stay upcoming.
  const done: Record<GoLiveStepId, boolean> = {
    brand: brandDone,
    domain: domainDone,
    staff: false,
    stock: false,
    customer: false,
  };

  let currentSet = false;
  const out = {} as Record<GoLiveStepId, GoLiveStatus>;
  for (const step of GO_LIVE_STEPS) {
    if (done[step.id]) {
      out[step.id] = "done";
    } else if (!currentSet) {
      out[step.id] = "current";
      currentSet = true;
    } else {
      out[step.id] = "upcoming";
    }
  }
  return out;
}
