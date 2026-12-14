import { useEffect, useMemo, useState } from "react";
import { KeyRound, MapPin, TriangleAlert } from "lucide-react";
import { tenant, groupMark, featureOn, applyBrand } from "./tenant";
import { locatorLane, pipelineStages } from "./config/locator";
import { useDesk, useSiteRows } from "./data/store";
import { useStaffSeat, previewSeats } from "./data/staffSession";
import { gbp } from "./lib/money";
import { LoginGate } from "./LoginGate";
import { roleOf, visibleMissing } from "./roles";
import { SiteControl } from "./SiteControl";
import { AdminSites } from "./AdminSites";
import { AdminGp } from "./AdminGp";
import { useGpAccess } from "./data/gpAccess";
import { listHint, normaliseSites, resolveSiteAccess, rowSiteTag } from "./data/sites";
import { loadServerSiteAccess } from "./data/siteAccess";

/** Each desk links back to the Forecourt account (billing, sites, support). */
const FORECOURT_ACCOUNT_URL = "https://forecourt.me/account";

const ALL_TABS = [
  { id: "overview", label: "Overview" },
  { id: "stock", label: "Stock" },
  { id: "locator", label: "Locator" },
  { id: "pipeline", label: "Pipeline" },
  { id: "customer", label: "Customer" },
  { id: "mind", label: "Keep in mind" },
];

export default function App() {
  return (
    <LoginGate>
      <Desk />
    </LoginGate>
  );
}

function Desk() {
  const boot = useDesk((s) => s.boot);
  const ready = useDesk((s) => s.ready);
  const { mode: authMode, seat: boundSeat, error: seatError } = useStaffSeat();
  const previewList = useMemo(() => previewSeats(), []);
  const [previewEmail, setPreviewEmail] = useState(previewList[0]?.email || "");

  const seat =
    authMode === "preview"
      ? previewList.find((s) => s.email === previewEmail) ?? previewList[0]
      : boundSeat;
  const pack = roleOf(seat?.role);
  // GP follows the dealer's "See GP and margins" switch, not the role alone.
  const gp = useGpAccess(authMode, seat?.role);
  const [tab, setTab] = useState("overview");
  const [view, setView] = useState(authMode === "customer" ? "customer" : "staff");
  const tabs = ALL_TABS.filter((t) => featureOn(t.id) && pack.tabs.includes(t.id));
  const mark = groupMark();
  const word = tenant.franchise?.word || "";
  const logo = "/brand/logo.svg";
  const setSiteAccess = useDesk((s) => s.setSiteAccess);
  const deskAdmin = ["management", "admin", "principal"].includes(seat?.role);
  const initials = String(seat?.name || pack.label).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  // Which sites this person sees. Supabase (0006) when present, tenant.json in preview.
  useEffect(() => {
    if (!seat) return;
    let live = true;
    const sites = normaliseSites(tenant.sites);
    (authMode === "staff" ? loadServerSiteAccess() : Promise.resolve(null)).then((server) => {
      if (live) setSiteAccess(resolveSiteAccess(seat, sites, server));
    });
    return () => {
      live = false;
    };
  }, [seat?.email, seat?.role, authMode, setSiteAccess]);

  useEffect(() => {
    applyBrand();
    boot();
  }, [boot]);

  useEffect(() => {
    if (authMode === "customer") {
      setView("customer");
      return;
    }
    if ((authMode === "staff" || authMode === "preview") && seat?.role) {
      const next = roleOf(seat.role);
      setTab(next.tabs.find((id) => featureOn(id)) || next.tabs[0] || "overview");
      if (authMode === "staff") setView("staff");
    }
  }, [authMode, seat?.role]);

  useEffect(() => {
    if (tab === "admin" && deskAdmin) return;
    if (!tabs.find((t) => t.id === tab)) setTab(tabs[0]?.id || "overview");
  }, [tab, tabs, deskAdmin]);

  if (!ready || authMode === "loading") return null;

  if (authMode === "customer") {
    return (
      <div className="shell">
        <div className="orb" />
        <header className="nav">
          <div>
            <div className="word">
              {mark} <span style={{ color: "rgba(255,255,255,0.35)" }}>+</span> <span>{word}</span>
            </div>
            <div className="eyebrow">Your order · {tenant.name}</div>
          </div>
          <div className="eyebrow">{tenant.domain}</div>
        </header>
        <div className="pane">
          <Customer />
          {seatError && (
            <p className="muted" style={{ marginTop: 12 }}>
              Staff seat lookup failed — showing customer view. {seatError}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <div className="orb" />
      <div className="orb orb-2" />
      <header className="nav">
        <div className="brand" style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <span className="mark">
            <img
              src={logo}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.parentElement.textContent = mark.slice(0, 1);
              }}
            />
          </span>
          <div className="word desk-name">{tenant.name} desk</div>
          <SiteControl />
        </div>
        <div className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {authMode === "preview" ? (
            <select
              value={seat?.email || ""}
              onChange={(e) => {
                setPreviewEmail(e.target.value);
                setView("staff");
              }}
              title="Preview only, for local demos. Not used when Supabase auth is on."
              style={{ height: 32, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}
            >
              {previewList.map((s) => (
                <option key={s.email || s.role} value={s.email}>
                  Preview · {s.name}, {roleOf(s.role).label}
                </option>
              ))}
            </select>
          ) : null}
          <a className="forecourt-link" href={FORECOURT_ACCOUNT_URL} target="_blank" rel="noopener noreferrer" title="Your Forecourt account: billing, sites and support">
            Forecourt
          </a>
          <span className="person" title={`Signed in as ${seat?.email || ""}`}>
            <span className="person-name">{seat?.name || ""}, {pack.label}</span>
            <span className="avatar">{initials}</span>
          </span>
        </div>
      </header>

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => { setTab(t.id); setView("staff"); }} type="button">
            {t.label}
          </button>
        ))}
        {deskAdmin && (
          <button className={tab === "admin" ? "on" : ""} onClick={() => { setTab("admin"); setView("staff"); }} type="button">
            Admin
          </button>
        )}
        {pack.tabs.includes("customer") && (
          <button type="button" onClick={() => setView(view === "staff" ? "customer" : "staff")} style={{ marginLeft: "auto" }}>
            {view === "staff" ? "As customer" : "As staff"}
          </button>
        )}
      </div>

      <div className="pane">
        {view === "customer" ? (
          <Customer />
        ) : tab === "admin" && deskAdmin ? (
          <>
            <AdminSites me={seat?.email} />
            <AdminGp />
          </>
        ) : tab === "stock" ? (
          <Stock canEdit={pack.editStock} />
        ) : tab === "locator" ? (
          <Locator canEdit={pack.editDeals} showGp={gp.see} canEditGp={gp.edit} />
        ) : tab === "pipeline" ? (
          <Pipeline canEdit={pack.editDeals} />
        ) : tab === "mind" ? (
          <Mind />
        ) : (
          <Overview showGp={gp.see} canEdit={pack.editDeals} />
        )}
      </div>
    </div>
  );
}

function Overview({ showGp = false, canEdit = true }) {
  const deals = useSiteRows("deals");
  const selectDeal = useDesk((s) => s.selectDeal);
  const toggleMonthEnd = useDesk((s) => s.toggleMonthEnd);
  const live = deals.filter((d) => d.stageIndex < 5);
  const gpSum = live.reduce((a, d) => a + (d.gp ?? 0), 0);
  // Without GP access, a deal leaks only on the gaps this person can see.
  const leaking = live.filter(
    (d) => (showGp && (d.gp == null || d.gp < 0)) || visibleMissing(d.missing, showGp).length > 0,
  );

  if (!live.length) {
    return (
      <div className="glass empty">
        No live deals yet. Add an order or ingest stock — this rooftop starts empty on purpose.
      </div>
    );
  }

  return (
    <div>
      <div className="stats">
        <div className="glass stat"><span className="eyebrow">Live deals</span><b>{live.length}</b></div>
        {showGp && <div className="glass stat"><span className="eyebrow">GP on book</span><b>{gbp(gpSum)}</b></div>}
        <div className="glass stat"><span className="eyebrow">Month-end</span><b>{live.filter((d) => d.monthEnd).length}</b></div>
        <div className="glass stat"><span className="eyebrow">Leaking</span><b className={leaking.length ? "warn" : ""}>{leaking.length}</b></div>
      </div>
      <div style={{ overflowX: "auto", marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>Deal</th><th>Vehicle</th><th>Stage</th>{showGp && <th>GP</th>}<th>ME</th><th></th>
            </tr>
          </thead>
          <tbody>
            {live.map((d) => (
              <tr key={d.id}>
                <td>
                  <div>{d.customer}</div>
                  <div className="eyebrow">{d.id}</div>
                </td>
                <td>
                  {d.vehicle}
                  <div className="faint">{d.colour}</div>
                </td>
                <td className="muted">{pipelineStages[d.stageIndex]}</td>
                {showGp && <td className={d.gp == null || d.gp < 0 ? "bad" : ""}>{d.gp == null ? "—" : gbp(d.gp)}</td>}
                <td>
                  <button
                    className="ghost"
                    type="button"
                    disabled={!canEdit}
                    onClick={() => canEdit && toggleMonthEnd(d.id)}
                  >
                    {d.monthEnd ? "ME" : "—"}
                  </button>
                </td>
                <td>
                  <button className="ghost" type="button" onClick={() => selectDeal(d.id)}>
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stock({ canEdit = true }) {
  const stock = useSiteRows("stock");
  const ingestFile = useDesk((s) => s.ingestFile);
  const access = useDesk((s) => s.siteAccess);
  const pick = useDesk((s) => s.sitePick);
  const [msg, setMsg] = useState("");
  const scopeName = access?.canSwitch
    ? pick === "all" ? (access.allSites ? "All sites" : "All my sites") : access.sites.find((x) => x.code === pick)?.name || pick
    : access?.sites?.length === 1 ? access.sites[0].name : "Your sites";

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const n = await ingestFile(file);
    setMsg(`${n} rows upserted by VIN`);
    e.target.value = "";
  }

  return (
    <div>
      {access?.scoped && (
        <div style={{ marginBottom: 8 }}>
          <div className="eyebrow">{scopeName}</div>
          <p className="faint" style={{ margin: "4px 0 0" }} data-testid="site-hint">{listHint(access, pick)}</p>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <p className="muted">
          {stock.length} units. Ingest is Excel / CSV, upsert by VIN
          {tenant.ingest === "manufacturer" ? " — manufacturer adapter is on." : "."}
        </p>
        {canEdit && (
          <label className="ghost" style={{ display: "inline-flex", alignItems: "center" }}>
            Upload spreadsheet
            <input type="file" accept=".xlsx,.xls,.csv" hidden onChange={onFile} />
          </label>
        )}
      </div>
      {msg && <p className="ok">{msg}</p>}
      {!stock.length && (
        <div className="glass empty" style={{ marginTop: 16 }}>
          No stock. Drop an Excel sheet — columns VIN, Model, Colour, Price, Miles.
        </div>
      )}
      <ul style={{ listStyle: "none", padding: 0, margin: "16px 0 0" }}>
        {stock.map((car) => (
          <li key={car.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
            <div>
              <strong>{car.vehicle}</strong>
              <div className="faint" style={{ display: "flex", gap: 12, marginTop: 4 }}>
                {rowSiteTag(access, pick, car.site) && (
                  <span className="site-tag" data-testid="row-site"><MapPin size={12} /> {rowSiteTag(access, pick, car.site)}</span>
                )}
                <span>{car.type}</span>
                <span><KeyRound size={12} /> {car.keys}</span>
                {car.missing && <span className="bad">Missing</span>}
              </div>
            </div>
            <div>{gbp(car.price)}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Locator({ canEdit = true, showGp = false, canEditGp = false }) {
  const deals = useSiteRows("deals");
  const selectedDealId = useDesk((s) => s.selectedDealId);
  const selectDeal = useDesk((s) => s.selectDeal);
  const setLocator = useDesk((s) => s.setLocator);
  const setGp = useDesk((s) => s.setGp);
  const deal = deals.find((d) => d.id === selectedDealId) ?? deals[0];
  const [gpMsg, setGpMsg] = useState("");

  if (!deal) return <div className="glass empty">No deals to locate.</div>;
  const open = visibleMissing(deal.missing, showGp);
  const pct = (deal.locatorIndex / (locatorLane.length - 1)) * 100;

  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "minmax(160px, 200px) 1fr" }}>
      <div>
        {deals.map((d) => (
          <button
            key={d.id}
            type="button"
            className={d.id === deal.id ? "ghost" : ""}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              marginBottom: 6,
              background: d.id === deal.id ? "rgba(255,255,255,0.1)" : "transparent",
              border: 0,
              color: "inherit",
              padding: "8px 10px",
              borderRadius: 8,
            }}
            onClick={() => selectDeal(d.id)}
          >
            {d.customer}
            <div className="eyebrow">{locatorLane[d.locatorIndex]?.code}</div>
          </button>
        ))}
      </div>
      <div>
        <h2 style={{ margin: 0 }}>{deal.vehicle}</h2>
        <p className="muted">
          {deal.customer} · {deal.colour} · {deal.vin.slice(-7)}
        </p>
        <div className="rail">
          <div className="rail-bar">
            <div className="rail-fill" style={{ width: `${pct}%` }} />
          </div>
          {locatorLane.map((step, i) => (
            <button
              key={step.code}
              type="button"
              onClick={() => canEdit && setLocator(deal.id, i)}
              style={{ background: "none", border: 0, color: "inherit", paddingTop: 0 }}
            >
              <div className={i <= deal.locatorIndex ? "dot on" : "dot"} />
              <div className="eyebrow">{step.code}</div>
              <div className="faint">{step.label}</div>
            </button>
          ))}
        </div>
        {showGp && (
          <div style={{ marginTop: 20, display: "flex", gap: 8, alignItems: "end" }}>
            <label className="faint">
              GP
              <input
                defaultValue={deal.gp ?? ""}
                key={`${deal.id}-${deal.gp}`}
                disabled={!canEditGp}
                inputMode="decimal"
                style={{ display: "block", marginTop: 6, width: 120 }}
                onBlur={async (e) => {
                  if (!canEditGp) return;
                  const n = e.target.value.trim();
                  if (n !== "" && !Number.isFinite(Number(n))) {
                    setGpMsg("GP needs to be a number.");
                    return;
                  }
                  const ok = await setGp(deal.id, n === "" ? null : Number(n));
                  setGpMsg(ok ? "" : "Could not save GP. Try again.");
                }}
              />
            </label>
            {gpMsg && <span className="warn">{gpMsg}</span>}
          </div>
        )}
        {open.length > 0 && (
          <p className="warn" style={{ marginTop: 16 }}>
            <TriangleAlert size={14} /> Still open: {open.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}

function Pipeline({ canEdit = true }) {
  const deals = useSiteRows("deals");
  const setStage = useDesk((s) => s.setStage);
  const access = useDesk((s) => s.siteAccess);
  const pick = useDesk((s) => s.sitePick);
  if (!deals.length) return <div className="glass empty">No pipeline yet.</div>;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {deals.map((d) => (
        <div key={d.id} className="glass" style={{ padding: 14 }}>
          <div>
            <strong>{d.customer}</strong>
            <div className="faint">{d.vehicle} · {d.customerType}{rowSiteTag(access, pick, d.site) ? <> · <span className="site-tag" data-testid="row-site">{rowSiteTag(access, pick, d.site)}</span></> : null}</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 10 }}>
            {pipelineStages.map((stage, i) => (
              <button
                key={stage}
                type="button"
                onClick={() => canEdit && setStage(d.id, i)}
                style={{
                  border: 0,
                  borderRadius: 6,
                  padding: "6px 10px",
                  fontSize: 11,
                  background: i === d.stageIndex ? "var(--accent)" : "rgba(255,255,255,0.06)",
                  color: i === d.stageIndex ? "var(--accent-ink)" : "var(--dim)",
                }}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Customer() {
  const deals = useSiteRows("deals");
  const selectedDealId = useDesk((s) => s.selectedDealId);
  const deal = deals.find((d) => d.id === selectedDealId) ?? deals[0];
  if (!deal) return <div className="glass empty">No customer order to show.</div>;
  const step = locatorLane[deal.locatorIndex];
  const pct = ((deal.locatorIndex + 1) / locatorLane.length) * 100;
  return (
    <div style={{ maxWidth: 420, margin: "0 auto" }}>
      <div className="eyebrow">Your order · {tenant.name}</div>
      <h2 style={{ margin: "6px 0" }}>{deal.vehicle}</h2>
      <p className="muted">{deal.colour}</p>
      <div className="glass" style={{ padding: 16, marginTop: 16 }}>
        <div className="eyebrow">Where it is</div>
        <div style={{ fontSize: 18, marginTop: 4 }}>{step?.label}</div>
        <div style={{ height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 99, marginTop: 12 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: "var(--accent)", borderRadius: 99 }} />
        </div>
      </div>
    </div>
  );
}

function Mind() {
  const briefs = useDesk((s) => s.briefs);
  const stock = useSiteRows("stock");
  const matches = useMemo(
    () =>
      briefs.map((b) => ({
        brief: b,
        hits: stock.filter((car) => car.price <= b.maxPrice),
      })),
    [briefs, stock],
  );
  if (!briefs.length) {
    return (
      <div className="glass empty">
        No saved briefs. This is Keep in mind — scan live stock against a customer want.
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {matches.map(({ brief, hits }) => (
        <div key={brief.id} className="glass" style={{ padding: 14 }}>
          <strong>{brief.name}</strong>
          <div className="faint">{brief.want} · ≤ {gbp(brief.maxPrice)}</div>
          {hits.slice(0, 3).map((h) => (
            <div key={h.id} className="muted" style={{ marginTop: 6 }}>
              {h.vehicle} · {gbp(h.price)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

