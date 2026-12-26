import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  Car,
  Check,
  ChevronDown,
  Compass,
  LayoutGrid,
  Moon,
  Plus,
  Sun,
} from "lucide-react";
import { DEMO_BOOKING_URL } from "@/components/demo-trial-cta";
import { Button } from "@/components/ui/button";
import "./v2-homepage-preview.css";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CHAPTERS = [
  { num: "01", label: "Overview", short: "Overview" },
  { num: "02", label: "Handovers", short: "Handovers" },
  { num: "03", label: "Spotlight", short: "Spotlight" },
  { num: "04", label: "Customer view", short: "Buyer" },
] as const;

const DEALS = [
  { car: "Kestrel Estate", buyer: "Sam Patel", status: "Ready today", bucket: 1 },
  { car: "Harbour Hatch", buyer: "Priya Nair", status: "Ready today", bucket: 1 },
  { car: "Millbrook SUV", buyer: "Owen Reid", status: "Awaiting prep", bucket: 2 },
] as const;

const HANDOVER_CHECKS = [
  { label: "Valet signed off", meta: "08:45 · Bay 4" },
  { label: "Fuel and mats checked", meta: "09:05 · Workshop" },
  { label: "Number plates fitted", meta: "09:20 · Prep" },
  { label: "Keys at reception", meta: "09:35 · Desk" },
] as const;

const JOURNEY_STAGES = ["Prepared", "Ready", "Handover day"] as const;

const RING_R = 30;
const RING_C = 2 * Math.PI * RING_R;

function GenericCarProfile({
  wheelDeg = 0,
  className = "",
}: {
  wheelDeg?: number;
  className?: string;
}) {
  const rot = wheelDeg.toFixed(1);
  return (
    <svg
      viewBox="0 0 360 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="180" cy="112" rx="142" ry="8" fill="rgba(0,0,0,0.45)" />
      <path
        d="M34 86 L40 62 C44 50 56 44 74 42 L116 39 L154 22 C166 17 184 16 210 16 L264 18 C282 19 294 26 306 41 L322 50 C332 56 336 66 336 78 L334 88 C333 93 329 96 322 96 L296 96 C294 79 280 68 264 68 C248 68 234 79 232 96 L128 96 C126 79 112 68 96 68 C80 68 66 79 64 96 L42 96 C36 96 33 92 34 86 Z"
        fill="#273241"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      <path
        d="M122 41 L156 26 C168 21 185 20 208 20 L262 22 C276 23 286 28 295 40 L122 41 Z"
        fill="#161d26"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.2"
      />
      <line x1="205" y1="20" x2="202" y2="41" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
      <path
        d="M52 58 L314 54"
        stroke="rgba(217, 162, 75, 0.35)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <rect x="315" y="57" width="16" height="6" rx="3" fill="#f3ecd7" />
      <rect x="38" y="57" width="11" height="6" rx="3" fill="#d9a24b" />
      <g transform={"translate(96 92) rotate(" + rot + ")"}>
        <circle r="22" fill="#121417" stroke="rgba(255,255,255,0.26)" strokeWidth="2.5" />
        <circle r="13" fill="#1d2229" stroke="rgba(217,162,75,0.55)" strokeWidth="1.5" />
        <line x1="-11" y1="0" x2="11" y2="0" stroke="rgba(244,242,236,0.55)" strokeWidth="1.8" />
        <line x1="0" y1="-11" x2="0" y2="11" stroke="rgba(244,242,236,0.55)" strokeWidth="1.8" />
        <circle r="3.5" fill="#d9a24b" />
      </g>
      <g transform={"translate(264 92) rotate(" + rot + ")"}>
        <circle r="22" fill="#121417" stroke="rgba(255,255,255,0.26)" strokeWidth="2.5" />
        <circle r="13" fill="#1d2229" stroke="rgba(217,162,75,0.55)" strokeWidth="1.5" />
        <line x1="-11" y1="0" x2="11" y2="0" stroke="rgba(244,242,236,0.55)" strokeWidth="1.8" />
        <line x1="0" y1="-11" x2="0" y2="11" stroke="rgba(244,242,236,0.55)" strokeWidth="1.8" />
        <circle r="3.5" fill="#d9a24b" />
      </g>
    </svg>
  );
}

interface FrameState {
  chapter: 0 | 1 | 2 | 3;
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  sweep: number;
}

function stateFromProgress(p: number): FrameState {
  const clamped = clamp01(p);
  const chapter: 0 | 1 | 2 | 3 =
    clamped < 0.25 ? 0 : clamped < 0.5 ? 1 : clamped < 0.75 ? 2 : 3;
  const c1 = seg(clamped, 0.0, 0.25);
  const c2 = seg(clamped, 0.25, 0.5);
  const c3 = seg(clamped, 0.5, 0.75);
  const c4 = seg(clamped, 0.75, 1.0);
  const sweep = easeOut(seg(clamped, 0.85, 0.99));
  return { chapter, c1, c2, c3, c4, sweep };
}

function AppFrame({
  state,
  theme,
  forceChapter,
}: {
  state: FrameState;
  theme: "light" | "dark";
  forceChapter?: 0 | 1 | 2 | 3;
}) {
  const activeChapter = forceChapter ?? state.chapter;

  const c1 = forceChapter === 0 ? 1 : state.c1;
  const deliveries = c1 < 0.22 ? 7 : c1 < 0.44 ? 8 : c1 < 0.68 ? 9 : 10;
  const ringFrac = lerp(0.7, 1, easeOut(seg(c1, 0.04, 0.7)));
  const ringOffset = RING_C * (1 - ringFrac);
  const checkT = easeOut(seg(c1, 0.7, 0.9));
  const segIndex = c1 < 0.42 ? 0 : c1 < 0.76 ? 1 : 2;

  const c2 = forceChapter === 1 ? 1 : state.c2;
  const drawerOpen = c2 >= 0.26;

  const c3 = forceChapter === 2 ? 1 : state.c3;
  const parkT = easeOut(seg(c3, 0.04, 0.62));
  const carX = lerp(-65, 0, parkT);
  const wheelDeg = lerp(-360, 0, parkT);
  const typeStep = (start: number, end: number) => {
    const t = easeOut(seg(c3, start, end));
    return {
      opacity: t,
      transform: "translateY(" + lerp(16, 0, t).toFixed(1) + "px)",
    };
  };

  const c4 = forceChapter === 3 ? 1 : state.c4;
  const journeyCarX = lerp(-34, 6, easeOut(seg(c4, 0.04, 0.55)));
  const journeyWheelDeg = lerp(-220, 0, easeOut(seg(c4, 0.04, 0.55)));
  const roadShift = lerp(0, -36, seg(c4, 0.0, 0.65));
  const stageDoneCount = c4 < 0.14 ? 1 : c4 < 0.34 ? 2 : 3;

  const navItems = [
    { label: "Overview", icon: LayoutGrid },
    { label: "Handovers", icon: CalendarClock },
    { label: "Spotlight", icon: Car },
    { label: "Buyer", icon: Compass },
  ] as const;

  return (
    <div
      className="v2-app"
      data-theme={theme}
      style={{ ["--v2-rail-idx" as string]: String(activeChapter) }}
    >
      <aside className="v2-rail" aria-label="Forecourt v2 preview navigation">
        <div className="v2-rail-brand">
          <img
            src="/brand/mark-dark.svg"
            alt=""
            width={28}
            height={28}
            decoding="async"
            aria-hidden="true"
          />
        </div>
        <div className="v2-rail-nav">
          <div className="v2-rail-pill" aria-hidden="true" />
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="v2-rail-item"
                data-active={activeChapter === idx ? "true" : "false"}
              >
                <Icon className="size-[18px]" aria-hidden="true" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </aside>

      <div className="v2-workspace">
        <div className="v2-topbar">
          <div>
            <div className="v2-date-eyebrow">THURSDAY 14 MAY · KESTREL MOTOR GROUP</div>
            <div className="v2-greeting">Good morning, Sam</div>
          </div>
          <div className="v2-topbar-actions">
            <div className="v2-theme-chip" aria-hidden="true">
              {theme === "dark" ? (
                <Moon className="size-4 text-[#d9a24b]" />
              ) : (
                <Sun className="size-4" />
              )}
            </div>
            <div className="v2-new-order-pill" aria-hidden="true">
              <Plus className="size-3.5" />
              <span>New order</span>
            </div>
          </div>
        </div>

        {activeChapter === 0 && (
          <div className="v2-ch1-grid" data-v2-chapter="1">
            <div className="v2-hero-card">
              <div className="v2-hero-inner v2-target-card">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.11em] text-white/60">
                    MAY DELIVERIES · KESTREL LANE
                  </div>
                  <div className="v2-target-count">
                    {deliveries} <span className="text-white/45">of 10</span>
                  </div>
                  <div className="mt-1.5 text-xs text-white/70">
                    {deliveries === 10
                      ? "Monthly target reached"
                      : String(10 - deliveries) + " handovers left this month"}
                  </div>
                </div>
                <svg
                  width="72"
                  height="72"
                  viewBox="0 0 72 72"
                  className="shrink-0"
                  aria-label={String(deliveries) + " of 10 deliveries"}
                >
                  <circle
                    cx="36"
                    cy="36"
                    r={RING_R}
                    fill="none"
                    stroke="rgba(255,255,255,0.13)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r={RING_R}
                    fill="none"
                    stroke="#d9a24b"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={RING_C}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 36 36)"
                  />
                  {checkT > 0.02 ? (
                    <path
                      d="M25 36.5 L32.5 44 L47 29.5"
                      fill="none"
                      stroke="#d9a24b"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="34"
                      strokeDashoffset={(34 * (1 - checkT)).toFixed(1)}
                    />
                  ) : (
                    <text
                      x="36"
                      y="40"
                      textAnchor="middle"
                      fill="#f4f2ec"
                      fontSize="14"
                      fontWeight="700"
                    >
                      {Math.round(ringFrac * 100)}%
                    </text>
                  )}
                </svg>
              </div>
            </div>

            <div className="v2-kpi-row">
              <div className="v2-kpi-card">
                <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--v2-ink-faint)]">
                  Cars on site
                </div>
                <div className="v2-kpi-num mt-1">18</div>
                <div className="mt-0.5 text-xs text-[var(--v2-ink-muted)]">3 arrived this week</div>
              </div>
              <div className="v2-kpi-card">
                <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--v2-ink-faint)]">
                  Ready today
                </div>
                <div className="v2-kpi-num mt-1">4</div>
                <div className="mt-0.5 text-xs text-[var(--v2-ink-muted)]">All keys logged</div>
              </div>
            </div>

            <div
              className="v2-seg-wrap"
              style={{ ["--v2-seg-idx" as string]: String(segIndex) }}
            >
              <div className="v2-seg-thumb" aria-hidden="true" />
              {(["All deals", "Ready today", "Awaiting prep"] as const).map((label, idx) => (
                <div
                  key={label}
                  className="v2-seg-item"
                  data-active={segIndex === idx ? "true" : "false"}
                >
                  {label}
                </div>
              ))}
            </div>

            <div className="v2-deal-list">
              {DEALS.map((deal) => {
                const matches = segIndex === 0 || deal.bucket === segIndex;
                return (
                  <div
                    key={deal.car}
                    className="v2-deal-row"
                    data-dim={matches ? "false" : "true"}
                    data-highlight={segIndex !== 0 && matches ? "true" : "false"}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-[var(--v2-ink)]">
                        {deal.car}
                      </div>
                      <div className="text-xs text-[var(--v2-ink-muted)]">{deal.buyer}</div>
                    </div>
                    <span
                      className="v2-pill-badge"
                      style={
                        deal.bucket === 1
                          ? { background: "rgba(217, 162, 75, 0.18)", color: "#9c6d20" }
                          : { background: "var(--v2-card-muted)", color: "var(--v2-ink-muted)" }
                      }
                    >
                      {deal.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeChapter === 1 && (
          <div className="flex flex-col" data-v2-chapter="2">
            <div
              className="v2-hero-card"
              style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
            >
              <div className="v2-hero-inner v2-handover-split">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#d9a24b]">
                    NEXT HANDOVER · BAY 2
                  </div>
                  <div className="v2-handover-clock">10:30</div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className="v2-pill-badge"
                      style={{ background: "rgba(217, 162, 75, 0.2)", color: "#f3cb85" }}
                    >
                      In 42 mins
                    </span>
                    <span className="text-xs text-white/75">Sam Patel · Slate Grey Estate</span>
                  </div>
                </div>
                <div className="relative flex items-center justify-center">
                  <div className="v2-car-floor-glow" aria-hidden="true" />
                  <GenericCarProfile className="relative z-10 w-full max-w-[260px]" />
                </div>
              </div>
              <div className="v2-hero-inner v2-readiness-bar">
                <span>4 of 4 checks ready</span>
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <span>{drawerOpen ? "Checklist open" : "Readiness checks"}</span>
                  <ChevronDown
                    className="size-4 transition-transform duration-300"
                    style={{ transform: drawerOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>

            <div className="v2-readiness-drawer" data-open={drawerOpen ? "true" : "false"}>
              <div className="v2-readiness-drawer-inner">
                <div className="v2-check-list">
                  {HANDOVER_CHECKS.map((item) => (
                    <div key={item.label} className="v2-check-row">
                      <span className="inline-flex items-center gap-2 font-medium text-[var(--v2-ink)]">
                        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#d9a24b]/20 text-[#9c6d20]">
                          <Check className="size-3" aria-hidden="true" />
                        </span>
                        {item.label}
                      </span>
                      <span className="text-[11px] text-[var(--v2-ink-faint)]">{item.meta}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeChapter === 2 && (
          <div className="flex flex-col gap-3" data-v2-chapter="3">
            <div className="v2-hero-card v2-spotlight-card">
              <div className="v2-hero-inner v2-spotlight-split">
                <div className="v2-car-stage">
                  <div
                    className="v2-car-floor-glow"
                    style={{ opacity: lerp(0.35, 1, parkT) }}
                    aria-hidden="true"
                  />
                  <div
                    className="w-full max-w-[320px]"
                    style={{ transform: "translateX(" + carX.toFixed(1) + "%)" }}
                    data-v2-spotlight-car
                  >
                    <GenericCarProfile wheelDeg={wheelDeg} className="w-full" />
                  </div>
                </div>

                <div className="flex flex-col items-start gap-2">
                  <div
                    className="text-[13px] font-semibold uppercase tracking-[0.11em] text-[#d9a24b]"
                    style={typeStep(0.16, 0.42)}
                  >
                    SHOWROOM STOCK · BAY 1
                  </div>
                  <div
                    className="text-3xl font-bold tracking-[-0.03em] text-[#f4f2ec] sm:text-4xl"
                    style={typeStep(0.26, 0.54)}
                  >
                    Kestrel Touring
                  </div>
                  <div
                    className="text-base font-medium text-white/75"
                    style={typeStep(0.38, 0.66)}
                  >
                    SE Hybrid · Deep Blue
                  </div>
                  <div
                    className="mt-1 flex flex-wrap items-center gap-3"
                    style={typeStep(0.5, 0.8)}
                  >
                    <span className="v2-plate-chip">KS26 MGR</span>
                    <span className="text-2xl font-bold tracking-[-0.02em] text-[#f4f2ec]">
                      £28,995
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="v2-spec-strip">
              <div className="v2-spec-pill">
                <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--v2-ink-faint)]">
                  Stock age
                </div>
                <div className="mt-0.5 font-semibold text-[var(--v2-ink)]">14 days on site</div>
              </div>
              <div className="v2-spec-pill">
                <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--v2-ink-faint)]">
                  Preparation
                </div>
                <div className="mt-0.5 font-semibold text-[var(--v2-ink)]">Valet signed off</div>
              </div>
              <div className="v2-spec-pill">
                <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--v2-ink-faint)]">
                  Key locator
                </div>
                <div className="mt-0.5 font-semibold text-[var(--v2-ink)]">Bay 1 desk</div>
              </div>
            </div>
          </div>
        )}

        {activeChapter === 3 && (
          <div className="flex flex-col gap-3" data-v2-chapter="4">
            <div className="v2-buyer-bar">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#d9a24b] text-xs font-bold text-[#111214]">
                  LM
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-[var(--v2-ink)]">
                    Liam Morris
                  </div>
                  <div className="truncate text-[11px] text-[var(--v2-ink-muted)]">
                    Kestrel Lane · Order #KL-418
                  </div>
                </div>
              </div>
              <span
                className="v2-pill-badge"
                style={{
                  background:
                    theme === "dark" ? "rgba(217, 162, 75, 0.18)" : "rgba(217, 162, 75, 0.16)",
                  color: theme === "dark" ? "#f3cb85" : "#8f631b",
                }}
              >
                Customer view
              </span>
            </div>

            <div className="v2-hero-card">
              <div className="v2-hero-inner v2-journey-scene">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#d9a24b]">
                      YOUR KESTREL TOURING
                    </div>
                    <div className="mt-0.5 text-lg font-bold tracking-[-0.02em] text-[#f4f2ec]">
                      Ready for handover at 10:30
                    </div>
                  </div>
                  <span className="v2-plate-chip">KS26 MGR</span>
                </div>

                <div className="v2-road-strip">
                  <div
                    className="v2-road-dashes"
                    style={{ transform: "translateX(" + roadShift.toFixed(1) + "px)" }}
                    aria-hidden="true"
                  />
                  <div
                    className="relative z-10 w-full max-w-[230px]"
                    style={{ transform: "translateX(" + journeyCarX.toFixed(1) + "%)" }}
                  >
                    <GenericCarProfile wheelDeg={journeyWheelDeg} className="w-full" />
                  </div>
                </div>

                <div className="v2-stage-pills">
                  {JOURNEY_STAGES.map((label, idx) => (
                    <div
                      key={label}
                      className="v2-stage-pill"
                      data-done={idx < stageDoneCount ? "true" : "false"}
                    >
                      <Check className="size-3 text-[#d9a24b]" aria-hidden="true" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="v2-deal-row">
              <div className="text-xs text-[var(--v2-ink-muted)]">
                Collection booked for Thursday 10:30 · Bring your driving licence
              </div>
              <span
                className="v2-pill-badge"
                style={{
                  background: theme === "dark" ? "#262a31" : "#efeae0",
                  color: "var(--v2-ink)",
                }}
              >
                {theme === "dark" ? "Dark mode" : "Light mode"}
              </span>
            </div>
          </div>
        )}
      </div>

      <nav className="v2-bottom-bar" aria-label="Forecourt v2 mobile preview navigation">
        <div className="v2-bbar-pill" aria-hidden="true" />
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="v2-bbar-item"
              data-active={activeChapter === idx ? "true" : "false"}
            >
              <Icon className="size-[17px]" aria-hidden="true" />
              <span>{item.label}</span>
            </div>
          );
        })}
        <div className="v2-bbar-item" data-active="false">
          <Plus className="size-[17px] text-[#d9a24b]" aria-hidden="true" />
          <span>New</span>
        </div>
      </nav>
    </div>
  );
}

export function V2HomepagePreview() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const el = runwayRef.current;
    let raf = 0;
    let visible = false;
    let listening = false;

    const measure = () => {
      raf = 0;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      setProgress(span > 1 ? clamp01(-r.top / span) : 1);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    const onScroll = () => {
      if (visible) schedule();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        schedule();
      },
      { rootMargin: "25% 0px" },
    );

    const start = () => {
      if (listening || !el) return;
      listening = true;
      io.observe(el);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      schedule();
    };

    const stop = () => {
      if (!listening) return;
      listening = false;
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const sync = () => {
      if (mq.matches) {
        setReducedMotion(true);
        stop();
        setProgress(1);
      } else {
        setReducedMotion(false);
        start();
      }
    };

    sync();
    mq.addEventListener("change", sync);
    return () => {
      stop();
      mq.removeEventListener("change", sync);
    };
  }, []);

  const state = stateFromProgress(progress);
  const sweepEdgeOp = state.sweep > 0.02 && state.sweep < 0.98 ? 1 : 0;

  return (
    <section
      id="v2-preview"
      className="v2-section"
      aria-labelledby="v2-preview-heading"
    >
      <div className="v2-intro">
        <span className="v2-eyebrow">WHAT&apos;S NEW IN V2</span>
        <h2
          id="v2-preview-heading"
          className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Forecourt v2 has landed.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
          A quieter, faster desk for sales teams, handovers and buyers. Keep scrolling to walk through the new layout from morning targets to customer view.
        </p>
        <div className="v2-status-pill">
          <span className="v2-status-dot" aria-hidden="true" />
          <span>Running internally now. Coming to the sample demo desk next.</span>
        </div>
      </div>

      {reducedMotion ? (
        <div className="v2-reduced-stack" data-v2-reduced="true">
          <div className="v2-frame-stack">
            <AppFrame state={stateFromProgress(0.24)} theme="light" forceChapter={0} />
          </div>
          <div className="v2-frame-stack">
            <AppFrame state={stateFromProgress(0.49)} theme="light" forceChapter={1} />
          </div>
          <div className="v2-frame-stack">
            <AppFrame state={stateFromProgress(0.74)} theme="light" forceChapter={2} />
          </div>
          <div className="v2-frame-stack">
            <AppFrame state={stateFromProgress(1)} theme="dark" forceChapter={3} />
          </div>
        </div>
      ) : (
        <div ref={runwayRef} className="v2-runway" data-v2-runway>
          <div className="v2-sticky" data-v2-sticky>
            <div className="v2-stage-wrap">
              <div className="v2-progress-bar" aria-hidden="true">
                {CHAPTERS.map((ch, idx) => {
                  const fill =
                    idx < state.chapter
                      ? 1
                      : idx > state.chapter
                        ? 0
                        : idx === 0
                          ? state.c1
                          : idx === 1
                            ? state.c2
                            : idx === 2
                              ? state.c3
                              : state.c4;
                  return (
                    <div
                      key={ch.num}
                      className="v2-progress-seg"
                      data-active={state.chapter === idx ? "true" : "false"}
                    >
                      <div className="v2-progress-label">
                        <span>
                          <span className="v2-progress-num">{ch.num} </span>
                          {ch.label}
                        </span>
                        {idx === 3 && state.sweep > 0.1 ? (
                          <span className="text-[#d9a24b]">
                            {state.sweep > 0.55 ? "Dark" : "Sweep"}
                          </span>
                        ) : null}
                      </div>
                      <div className="v2-progress-track">
                        <div
                          className="v2-progress-fill"
                          style={{ ["--seg-fill" as string]: fill.toFixed(3) }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="v2-frame-stack"
                data-v2-active-chapter={state.chapter + 1}
                data-v2-sweep={state.sweep.toFixed(3)}
                style={{
                  ["--v2-sweep" as string]: state.sweep.toFixed(4),
                  ["--v2-sweep-edge-op" as string]: String(sweepEdgeOp),
                }}
              >
                <AppFrame state={state} theme="light" />

                {state.sweep > 0.005 ? (
                  <>
                    <div className="v2-dark-sweep-layer" aria-hidden="true">
                      <AppFrame state={state} theme="dark" forceChapter={3} />
                    </div>
                    <div className="v2-sweep-edge" aria-hidden="true" />
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="v2-footer-strip">
        <p className="text-sm text-muted">
          Built on Kestrel sample data. Public demo desk gets v2 next.
        </p>
        <Button size="sm" className="cta-amber rounded-full" asChild>
          <a href={DEMO_BOOKING_URL} target="_blank" rel="noopener">
            Book a 15 minute look
          </a>
        </Button>
      </div>
    </section>
  );
}
