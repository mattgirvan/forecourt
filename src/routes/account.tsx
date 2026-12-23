import { AccountSectionContext } from "@/components/account/section-context";
import { createFileRoute, Link, useLocation, useNavigate } from "@tanstack/react-router";
import { planFromParam, staffAccountRedirect } from "@/lib/staff-nav";
import { signInSearchFor } from "@/lib/auth/return-path";
import { PillRow } from "@/components/ui/pill-row";
import { LiveView } from "@/components/account/live-view";
import { isLiveTenant } from "@/lib/live-view";
import { listManagedTenants } from "@/lib/server/members";
import { useEffect, useState, type ReactNode } from "react";

import { DealerPortal } from "@/components/account/portal";
import { SignInMethods } from "@/components/account/sign-in-methods";
import { SignInGate, useSbUser } from "@/lib/sb-session";
import { useWhoAmI } from "@/lib/who-am-i";
import { AppShell, type ShellNavItem } from "@/components/app-shell";
import { Building2, KeyRound, LayoutGrid, LifeBuoy } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FEATURES,
  INGEST,
  PLAN_ORDER,
  PLANS,
  defaultFeaturesFor,
  gbpPence,
  isBillingKind,
  isPlanId,
  normalizeBilling,
  normalizePlan,
  checkoutQuote,
  MONTHLY_START_LATEST_DAYS,
  monthlyStartSentence,
  onPaidTrial,
  type BillingKind,
  type FeatureId,
  type PlanId,
} from "@/lib/catalog";
import {
  confirmPayment,
  listMyOrders,
  listMyTenants,
  startCheckout,
  upsertTenant,
} from "@/lib/server/commerce";
import { trialAlreadyUsed } from "@/lib/server/checkout-guard";
import { whoAmI } from "@/lib/server/portal";
import { packageLive } from "@/lib/team";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useSbAccessToken } from "@/lib/sb-session";
import { supabaseReady } from "@/lib/sb";
import { BeforePayPanel } from "@/components/journey/after-you-pay";

type Search = {
  plan?: PlanId;
  billing?: BillingKind;
  checkout?: string;
  paid?: string;
  canceled?: string;
  session_id?: string;
  preview?: string;
  order?: string;
};

export const Route = createFileRoute("/account")({
  validateSearch: (raw: Record<string, unknown>): Search => ({
    // Any plan param counts as asking for a plan, so staff skip the Office redirect.
    // An unknown value falls back to Site, the default plan, instead of being dropped.
    plan: planFromParam(raw.plan, isPlanId, "site"),
    billing: isBillingKind(raw.billing) ? raw.billing : undefined,
    checkout: typeof raw.checkout === "string" ? raw.checkout : undefined,
    paid: typeof raw.paid === "string" ? raw.paid : undefined,
    canceled: typeof raw.canceled === "string" ? raw.canceled : undefined,
    session_id: typeof raw.session_id === "string" ? raw.session_id : undefined,
    preview: typeof raw.preview === "string" ? raw.preview : undefined,
    order: typeof raw.order === "string" ? raw.order : undefined,
  }),
  head: () =>
    pageHead({
      title: "Your account | Forecourt",
      description: "Your Forecourt package, orders and setup checklist.",
      path: "/account",
      noindex: true,
    }),
  component: AccountPage,
});

type TenantRow = Awaited<ReturnType<typeof listMyTenants>>[number];
type OrderRow = Awaited<ReturnType<typeof listMyOrders>>[number];

function AccountPage() {
  // Carry a chosen plan through sign-in, so it is still picked afterwards.
  const signInSearch = signInSearchFor(Route.useSearch());
  return (
    <SignInGate
      fallback={
        <SiteShell>
          <div className="mx-auto max-w-lg px-4 py-20 text-center">
            <h1 className="font-display text-3xl">Sign in or get started.</h1>
            <p className="mt-3 text-sm text-muted">
              New to Forecourt? Enter your work email and we will send you a code to get going.
              Already with us? Use the same email as before to see your package, billing and
              receipts.
            </p>
            <Button className="mt-6" asChild>
              <Link to="/login" search={signInSearch}>
                Continue with email
              </Link>
            </Button>
          </div>
        </SiteShell>
      }
    >
      <AccountShell>
        <AccountInner />
        <div id="security" className="scroll-mt-20">
          <SignInMethods />
        </div>
      </AccountShell>
    </SignInGate>
  );
}

function AccountShell({ children }: { children: ReactNode }) {
  const { me } = useWhoAmI();
  const { user } = useSbUser();
  const email = me?.email || user?.email || "";
  const [section, setSection] = useState("overview");
  const hash = useLocation({ select: (l) => l.hash });
  const nav: ShellNavItem[] = [
    { key: "overview", label: "Overview", icon: LayoutGrid, to: "/account", bottom: true },
    {
      key: "security",
      label: "Sign in and security",
      short: "Sign in",
      icon: KeyRound,
      to: "/account",
      hash: "security",
      bottom: true,
    },
    { key: "help", label: "Help", icon: LifeBuoy, to: "/contact", bottom: true },
    ...(me?.team
      ? [
          {
            key: "office",
            label: "Office",
            icon: Building2,
            to: "/office" as const,
            search: {},
            bottom: true,
          },
        ]
      : []),
  ];
  return (
    <AppShell
      area="account"
      items={nav}
      // Only the view that is showing is current: Sites and Change plan mark nothing.
      active={hash === "security" ? "security" : section === "overview" ? "overview" : null}
      pageKey="account"
      user={{ name: me?.name || email || "Your account", sub: me?.team ? "Forecourt team" : email }}
      menu={[]}
    >
      <AccountSectionContext.Provider value={setSection}>{children}</AccountSectionContext.Provider>
    </AppShell>
  );
}

function AccountInner() {
  const search = Route.useSearch();
  const token = useSbAccessToken();
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  // Accounts this user manages for an owner (manager-access.sql). Empty until the SQL runs.
  const [managed, setManaged] = useState<Awaited<ReturnType<typeof listManagedTenants>>>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [legal, setLegal] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [domain, setDomain] = useState("");
  const [sites, setSites] = useState("Main");
  const [ingest, setIngest] = useState("excel");
  const [features, setFeatures] = useState<Record<string, boolean>>(
    defaultFeaturesFor("site", "trial"),
  );
  const [plan, setPlan] = useState<PlanId>(search.plan ?? "site");
  const [billing, setBilling] = useState<BillingKind>(
    search.billing ?? (search.plan && search.plan !== "site" ? "subscription" : "trial"),
  );
  const [siteCount, setSiteCount] = useState(2);
  const [contractOk, setContractOk] = useState(false);
  const [termsOk, setTermsOk] = useState(false);
  const [team, setTeam] = useState(false);
  const [wantCheckout, setWantCheckout] = useState(Boolean(search.plan || search.checkout));
  const navigate = useNavigate();
  // Staff with no dealer account of their own belong in the office. Replace,
  // so Back does not bounce them into /account again.
  const sendToOffice = staffAccountRedirect({
    team,
    tenantCount: tenants.length,
    plan: search.plan,
    checkout: wantCheckout,
  });
  useEffect(() => {
    if (sendToOffice) void navigate({ to: "/office", search: {}, replace: true });
  }, [sendToOffice, navigate]);

  const chosen = PLANS[plan];
  // One trial per site (the checkout guard refuses a second): a site that has
  // had its trial goes straight to the full plan and Trial is hidden.
  const trialUsed =
    activeId != null && trialAlreadyUsed(orders.filter((o) => o.tenant_id === activeId));
  const trialLocked = plan !== "site" || trialUsed;
  const effectiveBilling: BillingKind = trialLocked ? "subscription" : billing;
  const activeTenant = tenants.find((x) => x.id === activeId);
  // Same rule as startCheckout (catalog checkoutQuote), so the Pay button
  // always shows what Stripe will charge. A trial whose desk is already live
  // still converts with the trial credit.
  const quote = checkoutQuote({
    plan,
    billing: effectiveBilling,
    siteCount,
    convertFromTrial:
      plan === "site" && effectiveBilling === "subscription" && onPaidTrial(activeTenant),
    tenant: activeTenant,
  });
  const converting = quote.convert;
  const setup = quote.setupPence;
  const monthly = quote.monthlyPence;
  const monthlyNow = quote.monthlyNow;
  const dueToday = quote.dueTodayPence;
  const needsContract = Boolean(chosen.contractMonths);

  useEffect(() => {
    if ((plan !== "site" || trialUsed) && billing !== "subscription") setBilling("subscription");
  }, [plan, billing, trialUsed]);

  useEffect(() => {
    setFeatures(defaultFeaturesFor(plan, effectiveBilling));
    if (plan === "franchise" || plan === "group") setIngest("manufacturer");
    if (plan === "site" && effectiveBilling === "trial") setIngest("excel");
  }, [plan, effectiveBilling]);

  async function reload() {
    if (!token) return;
    const [t, o, me] = await Promise.all([
      listMyTenants({ data: { token } }),
      listMyOrders({ data: { token } }),
      whoAmI({ data: { token } }).catch(() => ({ email: "", team: false })),
    ]);
    setTenants(t);
    setOrders(o);
    void listManagedTenants({ data: { token } })
      .then(setManaged)
      .catch(() => setManaged([]));
    setTeam(me.team);
    const current = t.find((x) => x.id === activeId) ?? t[0];
    if (current) setActiveId(current.id);
  }

  useEffect(() => {
    if (!supabaseReady()) {
      setNotice("Supabase anon key is missing on this deploy.");
      return;
    }
    if (!token) return;
    void reload().catch(() => setNotice("Could not load account."));
    const sessionId = search.session_id;
    const preview = search.preview;
    const order = search.order;
    if (sessionId || preview) {
      void confirmPayment({
        data: {
          token,
          sessionId: sessionId ?? undefined,
          previewOrderId: order ? Number(order) : undefined,
        },
      }).then((r) => {
        if (r.ok) setNotice("Paid, thank you. Next, book your kickoff call.");
        else if (sessionId)
          setNotice(
            "We could not confirm the payment yet. If Stripe took it, it will show here shortly.",
          );
        void reload();
      });
    }
    if (search.canceled) setNotice("Checkout was cancelled. Nothing was taken.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function loadTenant(t: TenantRow) {
    setActiveId(t.id);
    setName(t.name);
    setLegal(t.legal);
    setPhone(t.phone);
    setEmail(t.email);
    setDomain(t.domain);
    try {
      const list = JSON.parse(t.sites) as string[];
      setSites(list.join(", "));
      setSiteCount(Math.max(2, list.length));
    } catch {
      setSites(t.sites);
    }
    try {
      setFeatures(JSON.parse(t.features) as Record<string, boolean>);
    } catch {
      /* keep */
    }
    setIngest(t.ingest);
    const p = normalizePlan(t.plan);
    setPlan(p);
    setBilling(normalizeBilling(p, t.billing));
    if (typeof t.site_count === "number" && t.site_count > 0) setSiteCount(t.site_count);
  }

  async function persist() {
    if (!token) return null;
    if (!name.trim()) {
      setNotice("Need a dealership name.");
      return null;
    }
    const siteList = sites
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const count =
      plan === "group"
        ? Math.max(PLANS.group.minSites, siteCount, siteList.length)
        : siteList.length || 1;
    const res = await upsertTenant({
      data: {
        token,
        name,
        legal,
        phone,
        email,
        domain,
        sites: siteList.length ? siteList : ["Main"],
        features,
        ingest,
        plan,
        billing: effectiveBilling,
        siteCount: count,
      },
    });
    setActiveId(res.id);
    return { ...res, siteCount: count };
  }

  async function save() {
    setBusy(true);
    try {
      const res = await persist();
      if (!res) return;
      setNotice("Saved.");
      await reload();
      setActiveId(res.id);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not save the site.");
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!token) return;
    if (!name.trim()) {
      setNotice("Need a dealership name.");
      return;
    }
    if (needsContract && !contractOk) {
      setNotice("Franchise and group are a 12-month contract. Tick to continue.");
      return;
    }
    if (!termsOk) {
      setNotice("Tick that you agree to the terms.");
      return;
    }
    setBusy(true);
    try {
      const saved = await persist();
      if (!saved) return;
      const res = await startCheckout({
        data: {
          token,
          plan,
          billing: effectiveBilling,
          origin: window.location.origin,
          tenantId: saved.id,
          siteCount: saved.siteCount,
          convertFromTrial: converting,
        },
      });
      if (res.url) {
        window.location.assign(res.url);
        return;
      }
      setNotice(res.message ?? "Checkout didn’t open. Try again.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not start checkout.");
    } finally {
      setBusy(false);
    }
  }

  const todayLine =
    effectiveBilling === "trial"
      ? `${gbpPence(setup)} for the 60-day trial`
      : monthlyNow
        ? `${gbpPence(dueToday)}: setup and first month`
        : `${gbpPence(dueToday)} one-off setup`;
  const monthlyLine =
    effectiveBilling === "trial"
      ? "Only if you subscribe. Confirm access to start the 60 days."
      : `${gbpPence(monthly)} a month${chosen.perSite ? ` for ${siteCount} sites` : ""}, ${
          monthlyNow
            ? "from today"
            : `from your go live day, or ${MONTHLY_START_LATEST_DAYS} days after payment if that comes first`
        }`;

  const payLabel = (() => {
    if (busy) return "Opening…";
    if (effectiveBilling === "trial") return `Pay ${gbpPence(setup)} for the pilot`;
    if (monthlyNow) return `Pay ${gbpPence(dueToday)} today: setup and first month`;
    if (converting) return `Pay ${gbpPence(setup)} remaining setup today`;
    return `Pay ${gbpPence(setup)} setup today`;
  })();

  const live = tenants.filter((t) => packageLive(t.status));
  const current = live.find((t) => t.id === activeId) ?? live[0] ?? null;
  const showPortal = Boolean(current) && !search.plan && !wantCheckout;

  async function convert() {
    if (!token || !current) return;
    setBusy(true);
    try {
      const res = await startCheckout({
        data: {
          token,
          plan: "site",
          billing: "subscription",
          origin: window.location.origin,
          tenantId: current.id,
          siteCount: current.site_count ?? 1,
          convertFromTrial: true,
        },
      });
      if (res.url) {
        window.location.assign(res.url);
        return;
      }
      setNotice(res.message ?? "Checkout didn’t open. Try again.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not start checkout.");
    } finally {
      setBusy(false);
    }
  }

  if (sendToOffice) return null;

  if (showPortal && current && token && isLiveTenant(current)) {
    return <LiveView token={token} tenant={current} />;
  }

  // A manager with no account of their own: show the owner's account, read mostly.
  const managedLive = managed.find((t) => isLiveTenant(t));
  if (token && !team && live.length === 0 && managedLive && !search.plan && !wantCheckout) {
    return <LiveView token={token} tenant={managedLive} role="manager" />;
  }

  if (showPortal && current && token) {
    return (
      <DealerPortal
        key={current.id}
        token={token}
        tenant={current}
        notice={notice}
        converting={busy}
        onConvert={
          normalizeBilling(normalizePlan(current.plan), current.billing) === "trial"
            ? () => void convert()
            : undefined
        }
        onNewPackage={() => setWantCheckout(true)}
      />
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.9fr]">
      <div>
        <p className="text-[13px] font-medium text-muted">Get started</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Your package.</h1>
        <p className="mt-3 max-w-md text-sm text-muted">
          Site pilots are by invitation. Save your details first, then contact hello@forecourt.me to arrange access.
        </p>
        {current && (
          <button
            type="button"
            className="mt-3 text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
            onClick={() => setWantCheckout(false)}
          >
            Back to account
          </button>
        )}
        {notice && (
          <p className="mt-4 rounded-md border border-line bg-elevated px-3 py-2 text-sm">
            {notice}
          </p>
        )}

        <div className="mt-8 grid gap-2 sm:grid-cols-3">
          {PLAN_ORDER.map((id) => {
            const p = PLANS[id];
            const on = plan === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPlan(id)}
                className={cn(
                  "rounded-2xl border px-4 py-4 text-left transition-colors",
                  on
                    ? "border-line-strong bg-elevated"
                    : "border-line bg-bg hover:border-line-strong",
                )}
              >
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-subtle">
                  {p.tag}
                </div>
                <div className="mt-1 text-lg font-semibold tracking-tight">{p.name}</div>
                <div className="mt-2 text-xs leading-relaxed text-muted">
                  {p.trial ? "60-day trial available" : "12-month contract"}
                </div>
              </button>
            );
          })}
        </div>

        {plan === "site" && trialUsed && (
          <p className="mt-4 text-sm text-muted">
            This site has already had its 60-day trial, so it goes on the full plan.
          </p>
        )}
        {plan === "site" && (
          <div className={cn("mt-4 grid gap-2", !trialUsed && "sm:grid-cols-2")}>
            {!trialUsed && (
              <button
                type="button"
                onClick={() => setBilling("trial")}
                className={cn(
                  "rounded-2xl border px-4 py-3 text-left",
                  effectiveBilling === "trial" ? "border-line-strong bg-elevated" : "border-line",
                )}
              >
                <div className="text-sm font-medium">60-day trial</div>
                <div className="mt-1 text-xs text-muted">
                  {gbpPence(PLANS.site.trialPence!)} once. Sales, management, host and progressor. Your 60 days start when you confirm access.
                </div>
              </button>
            )}
            <button
              type="button"
              onClick={() => setBilling("subscription")}
              className={cn(
                "rounded-2xl border px-4 py-3 text-left",
                effectiveBilling === "subscription"
                  ? "border-line-strong bg-elevated"
                  : "border-line",
              )}
            >
              <div className="text-sm font-medium">Subscribe</div>
              <div className="mt-1 text-xs text-muted">
                {gbpPence(PLANS.site.setupPence)} setup + {gbpPence(PLANS.site.monthPence)}/month.
                Every role, unlimited staff logins.
              </div>
            </button>
          </div>
        )}

        {plan !== "site" && (
          <p className="mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm text-muted">
            {chosen.why}
          </p>
        )}

        <div className="mt-8 space-y-4">
          <Field label="Dealership" htmlFor="n">
            <Input id="n" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Legal name" htmlFor="l">
            <Input id="l" value={legal} onChange={(e) => setLegal(e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Showroom phone" htmlFor="p">
              <Input id="p" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Sales inbox" htmlFor="e">
              <Input id="e" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
          </div>
          <Field label="Website you’d like" htmlFor="d">
            <Input
              id="d"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="sales.yourdealership.co.uk"
            />
          </Field>
          <Field label={plan === "group" ? "Sites (comma separated)" : "Site"} htmlFor="s">
            <Input id="s" value={sites} onChange={(e) => setSites(e.target.value)} />
          </Field>
          {plan === "group" && (
            <Field label="How many sites" htmlFor="sc">
              <Input
                id="sc"
                type="number"
                min={PLANS.group.minSites}
                value={siteCount}
                onChange={(e) =>
                  setSiteCount(
                    Math.max(PLANS.group.minSites, Number(e.target.value) || PLANS.group.minSites),
                  )
                }
              />
            </Field>
          )}
          <div>
            <Label>Ingest</Label>
            <PillRow
              className="mt-2"
              kind="radio"
              size="sm"
              label="Ingest"
              value={ingest}
              onChange={setIngest}
              options={INGEST.map((i) => ({ id: i.id, label: i.label }))}
            />
          </div>
          <div>
            <Label>Features</Label>
            <PillRow
              className="mt-2"
              kind="toggle"
              size="sm"
              label="Features"
              options={FEATURES.map((f) => ({ id: f.id as FeatureId, label: f.label }))}
              isOn={(id) => Boolean(features[id])}
              onToggle={(id) => setFeatures((prev) => ({ ...prev, [id]: !prev[id] }))}
            />
          </div>
          <div className="rounded-md border border-line bg-surface px-3 py-3 text-sm">
            <div className="font-medium">Before you pay</div>
            <ul className="mt-2 space-y-1 text-muted">
              <li>
                Due today: {gbpPence(dueToday)}
                {effectiveBilling === "trial"
                  ? ""
                  : monthlyNow
                    ? " (setup and your first month)"
                    : " (one-off setup)"}
              </li>
              {effectiveBilling !== "trial" && (
                <li>
                  {monthlyNow
                    ? `Then ${gbpPence(monthly)} a month${chosen.perSite ? ` for ${siteCount} sites` : ""}, from today.`
                    : monthlyStartSentence(monthly)}
                  {chosen.contractMonths
                    ? ` ${chosen.contractMonths} month contract.`
                    : " Month to month."}
                </li>
              )}
              {effectiveBilling === "trial" && (
                <li>Confirm access in your account to start the 60 days. Convert during the trial for £1,500 off setup.</li>
              )}
              <li>
                Full terms, including payment and sign-off:{" "}
                <Link to="/terms" className="text-fg underline-offset-4 hover:underline">
                  Terms
                </Link>
                . Isolation:{" "}
                <Link to="/trust" className="text-fg underline-offset-4 hover:underline">
                  Trust
                </Link>
                .
              </li>
            </ul>
          </div>
          {needsContract && (
            <label className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-3 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={contractOk}
                onChange={(e) => setContractOk(e.target.checked)}
              />
              <span>
                {chosen.contractMonths}-month contract. Setup {gbpPence(setup)}, then{" "}
                {gbpPence(monthly)}
                {chosen.perSite ? ` for ${siteCount} sites` : ""} each month. No 60-day trial on{" "}
                {chosen.name.toLowerCase()}.
              </span>
            </label>
          )}
          <label className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-3 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={termsOk}
              onChange={(e) => setTermsOk(e.target.checked)}
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="underline-offset-4 hover:underline">
                terms
              </Link>
              ,{" "}
              <Link to="/privacy" className="underline-offset-4 hover:underline">
                privacy
              </Link>
              , and{" "}
              <Link to="/dpa" className="underline-offset-4 hover:underline">
                data
              </Link>{" "}
              addendum. This is a business purchase.
            </span>
          </label>
          <p className="text-sm text-muted lg:hidden">
            After you pay: book your kickoff call, we set up your desk, you try a preview and test
            it, then you go live.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {effectiveBilling === "trial" || converting ? <Button
              type="button"
              size="lg"
              onClick={() => void pay()}
              disabled={busy || !name.trim() || !termsOk || (needsContract && !contractOk)}
            >
              {payLabel}
            </Button> : <Button asChild><Link to="/contact">Discuss your subscription</Link></Button>}
            <Button
              type="button"
              variant="ghost"
              onClick={() => void save()}
              disabled={busy || !name.trim()}
            >
              Save
            </Button>
          </div>
          <BeforePayPanel className="lg:hidden" todayLine={todayLine} monthlyLine={monthlyLine} />
        </div>

        {tenants.length > 0 && (
          <ul className="mt-8 space-y-2">
            {tenants.map((t) => {
              const p = normalizePlan(t.plan);
              const b = normalizeBilling(p, t.billing);
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => loadTenant(t)}
                    className={cn(
                      "w-full rounded-md border px-3 py-2 text-left text-sm",
                      t.id === activeId ? "border-line-strong bg-elevated" : "border-line",
                    )}
                  >
                    <span className="font-medium">{t.name}</span>
                    <span className="ml-2 font-mono text-[11px] uppercase text-subtle">
                      {t.status} · {p}
                      {b === "trial" ? " trial" : ""}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <aside className="space-y-6">
        <div className="rounded-lg border border-line p-5">
          <h2 className="font-display text-2xl tracking-tight">{chosen.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{chosen.body}</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {chosen.includes.map((line) => (
              <li key={line} className="border-b border-line py-2">
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            {effectiveBilling === "trial" ? (
              <>First charge {gbpPence(setup)}. Monthly fees apply only if you subscribe.</>
            ) : (
              <>
                Today {gbpPence(dueToday)}
                {monthlyNow ? " for setup and your first month" : " for the one-off setup"}.{" "}
                {monthlyNow
                  ? `Then ${gbpPence(monthly)} a month${chosen.perSite ? ` for ${siteCount} sites` : ""}.`
                  : monthlyStartSentence(monthly)}
              </>
            )}
          </p>
        </div>
        <BeforePayPanel
          className="hidden lg:block"
          todayLine={todayLine}
          monthlyLine={monthlyLine}
        />
        <div className="rounded-lg border border-line p-5">
          <h2 className="font-medium">Orders</h2>
          {orders.length === 0 ? (
            <p className="mt-2 text-sm text-muted">None yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {orders.map((o) => (
                <li key={o.id} className="flex justify-between border-b border-line py-2">
                  <span>
                    {normalizePlan(o.plan)}
                    {"kind" in o && o.kind ? ` · ${o.kind}` : ""} · {gbpPence(o.amount_pence)}
                  </span>
                  <span className="font-mono text-[11px] uppercase text-subtle">{o.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
