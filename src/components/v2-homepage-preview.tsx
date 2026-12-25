import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, Check, Moon, RotateCcw, Sun } from "lucide-react";
import { DEMO_BOOKING_URL } from "@/components/demo-trial-cta";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import "./v2-homepage-preview.css";

type TabId = "goal" | "spotlight" | "customer" | "phone";
type ThemeMode = "dark" | "light";
type CarId = "estate" | "hatchback" | "suv";
type CustomerStage = "arriving" | "parking" | "ready" | "handover";

const TABS: readonly { id: TabId; label: string; caption: string }[] = [
  {
    id: "goal",
    label: "Goal ring",
    caption:
      "A quiet amber ring shows how close you are to target, with a brief celebration when you hit it.",
  },
  {
    id: "spotlight",
    label: "Car spotlight",
    caption:
      "Tap any car and the header matches its paint while the silhouette rolls into view.",
  },
  {
    id: "customer",
    label: "Customer view",
    caption:
      "Buyers open their order and watch each stage move, from rolling in to handover day.",
  },
  {
    id: "phone",
    label: "Phone sheets",
    caption:
      "Made for a thumb and a busy morning, with 44px tap targets and a slide-up sheet.",
  },
];

const STOCK_CARS: readonly {
  id: CarId;
  name: string;
  paintLabel: string;
  paintHex: string;
  status: string;
  location: string;
  handoverNote: string;
}[] = [
  {
    id: "estate",
    name: "Slate Grey Estate",
    paintLabel: "Slate Grey",
    paintHex: "#47505a",
    status: "Valet done",
    location: "Bay 4",
    handoverNote: "Keys logged with handover desk",
  },
  {
    id: "hatchback",
    name: "Deep Blue Hatchback",
    paintLabel: "Deep Blue",
    paintHex: "#263c5a",
    status: "Photos ready",
    location: "Showroom",
    handoverNote: "Advert photos signed off this morning",
  },
  {
    id: "suv",
    name: "Warm Silver SUV",
    paintLabel: "Warm Silver",
    paintHex: "#8b877d",
    status: "Awaiting handover",
    location: "Bay 2",
    handoverNote: "Customer arriving at 14:30",
  },
];

const CUSTOMER_STAGES: readonly {
  id: CustomerStage;
  label: string;
  detail: string;
}[] = [
  {
    id: "arriving",
    label: "Arriving",
    detail: "Rolling into Kestrel from the delivery transporter.",
  },
  {
    id: "parking",
    label: "Parking",
    detail: "Parked in the preparation bay for workshop checks.",
  },
  {
    id: "ready",
    label: "Ready to go",
    detail: "Valeted, checked, and waiting for collection.",
  },
  {
    id: "handover",
    label: "Handover day",
    detail: "Keys are on the desk and your bay is set.",
  },
];

const BURST_PARTICLES = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  const radius = 58 + (i % 3) * 14;
  return {
    id: i,
    dx: Math.round(Math.cos(angle) * radius),
    dy: Math.round(Math.sin(angle) * radius),
    size: i % 2 === 0 ? 6 : 4,
    colour: i % 3 === 0 ? "#F6F3EC" : "#d9a24b",
  };
});

const HANDOVER_SPARKS = [
  { id: 0, x: 24, y: 26, dx: -8, dy: -22, colour: "#d9a24b" },
  { id: 1, x: 38, y: 20, dx: -4, dy: -26, colour: "#F6F3EC" },
  { id: 2, x: 52, y: 18, dx: 2, dy: -28, colour: "#d9a24b" },
  { id: 3, x: 66, y: 22, dx: 6, dy: -24, colour: "#F6F3EC" },
  { id: 4, x: 78, y: 28, dx: 10, dy: -20, colour: "#d9a24b" },
  { id: 5, x: 46, y: 28, dx: -6, dy: -18, colour: "#d9a24b" },
  { id: 6, x: 60, y: 26, dx: 5, dy: -19, colour: "#F6F3EC" },
  { id: 7, x: 32, y: 30, dx: -10, dy: -16, colour: "#F6F3EC" },
];

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function CarSilhouette({
  kind,
  className,
  onBanner = false,
  headlightsOn = false,
}: {
  kind: CarId;
  className?: string;
  onBanner?: boolean;
  headlightsOn?: boolean;
}) {
  const bodyFill = onBanner ? "#f6f3ec" : "var(--v2-car-body)";
  const windowFill = onBanner ? "rgba(17, 18, 20, 0.34)" : "var(--v2-car-window)";
  const wheelRing = onBanner ? "#d9a24b" : "var(--v2-car-wheel)";
  const wheelCentre = onBanner ? "#111214" : "var(--v2-card)";

  const bodyPath =
    kind === "estate"
      ? "M22 62 L24 44 L48 39 L74 23 L146 23 L172 39 L196 44 L200 62 Z"
      : kind === "hatchback"
        ? "M28 62 L32 45 L56 39 L78 23 L134 23 L158 38 L188 45 L192 62 Z"
        : "M22 62 L24 41 L46 36 L68 18 L148 18 L174 36 L198 41 L200 62 Z";

  const windowPath =
    kind === "estate"
      ? "M78 28 L142 28 L161 39 L58 39 Z"
      : kind === "hatchback"
        ? "M81 28 L130 28 L148 39 L63 39 Z"
        : "M72 23 L143 23 L163 36 L55 36 Z";

  const frontX = kind === "hatchback" ? 190 : 198;
  const gradId = "v2-beam-" + kind + (onBanner ? "-banner" : "");
  const beamPoints = frontX + ",46 " + (frontX + 46) + ",36 " + (frontX + 46) + ",60 " + frontX + ",53";

  return (
    <svg
      viewBox="0 0 248 82"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9a24b" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#F6F3EC" stopOpacity="0" />
        </linearGradient>
      </defs>

      <polygon
        data-headlight="1"
        data-on={headlightsOn ? "1" : "0"}
        points={beamPoints}
        fill={"url(#" + gradId + ")"}
        className="v2-headlight-beam"
      />

      <path d={bodyPath} fill={bodyFill} />
      <path d={windowPath} fill={windowFill} />
      <rect x={frontX - 6} y="46" width="6" height="5" rx="2" fill="#d9a24b" />

      <g data-wheel="rear" style={{ transformOrigin: "62px 62px" }}>
        <circle cx="62" cy="62" r="14" fill={wheelCentre} stroke={wheelRing} strokeWidth="4" />
        <line x1="62" y1="51" x2="62" y2="73" stroke={wheelRing} strokeWidth="2" />
        <line x1="51" y1="62" x2="73" y2="62" stroke={wheelRing} strokeWidth="2" />
      </g>

      <g data-wheel="front" style={{ transformOrigin: "162px 62px" }}>
        <circle cx="162" cy="62" r="14" fill={wheelCentre} stroke={wheelRing} strokeWidth="4" />
        <line x1="162" y1="51" x2="162" y2="73" stroke={wheelRing} strokeWidth="2" />
        <line x1="151" y1="62" x2="173" y2="62" stroke={wheelRing} strokeWidth="2" />
      </g>
    </svg>
  );
}

export function V2HomepagePreview() {
  const [activeTab, setActiveTab] = useState<TabId>("goal");
  const [theme, setTheme] = useState<ThemeMode>("dark");

  // Tab 1: Goal ring
  const [deliveries, setDeliveries] = useState<number>(9);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const burstContainerRef = useRef<HTMLDivElement | null>(null);

  // Tab 2: Car spotlight
  const [selectedCar, setSelectedCar] = useState<CarId>("estate");
  const spotlightCarRef = useRef<HTMLDivElement | null>(null);

  // Tab 3: Customer view
  const [customerStage, setCustomerStage] = useState<CustomerStage>("arriving");
  const customerCarRef = useRef<HTMLDivElement | null>(null);
  const sparksRef = useRef<HTMLDivElement | null>(null);

  // Tab 4: Phone sheets
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [sheetFeedback, setSheetFeedback] = useState<string>(
    "Tap Quick update to test the mobile composer sheet.",
  );
  const sheetPanelRef = useRef<HTMLDivElement | null>(null);

  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    goal: null,
    spotlight: null,
    customer: null,
    phone: null,
  });

  const ringRadius = 68;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - deliveries / 10);

  const animateGoalCompletion = useCallback(() => {
    setDeliveries(10);
    const reduced = prefersReducedMotion();
    const ringEl = ringRef.current;
    const burstEl = burstContainerRef.current;

    if (ringEl && typeof ringEl.animate === "function") {
      if (reduced) {
        ringEl.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      } else {
        ringEl.animate(
          [
            { strokeDashoffset: ringCircumference * 0.1 },
            { strokeDashoffset: 0 },
          ],
          { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
        );
      }
    }

    if (!reduced && burstEl) {
      const dots = burstEl.querySelectorAll<HTMLSpanElement>("[data-burst-dot]");
      dots.forEach((dot, idx) => {
        const p = BURST_PARTICLES[idx];
        if (!p || typeof dot.animate !== "function") return;
        const midX = Math.round(p.dx * 0.72);
        const midY = Math.round(p.dy * 0.72);
        dot.animate(
          [
            { transform: "translate(-50%, -50%) translate(0px, 0px) scale(0.4)", opacity: 0 },
            {
              transform: "translate(-50%, -50%) translate(" + midX + "px, " + midY + "px) scale(1)",
              opacity: 1,
              offset: 0.35,
            },
            {
              transform: "translate(-50%, -50%) translate(" + p.dx + "px, " + p.dy + "px) scale(0.2)",
              opacity: 0,
            },
          ],
          {
            duration: 780,
            delay: (idx % 5) * 18,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both",
          },
        );
      });
    }
  }, [ringCircumference]);

  const animateSpotlightDriveIn = useCallback(() => {
    const carWrap = spotlightCarRef.current;
    if (!carWrap || typeof carWrap.animate !== "function") return;
    if (prefersReducedMotion()) {
      carWrap.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      return;
    }

    carWrap.animate(
      [
        { transform: "translateX(56px)", opacity: 0.25 },
        { transform: "translateX(0px)", opacity: 1 },
      ],
      { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
    );

    const wheels = carWrap.querySelectorAll<SVGGElement>("[data-wheel]");
    wheels.forEach((w) => {
      if (typeof w.animate !== "function") return;
      w.animate([{ transform: "rotate(220deg)" }, { transform: "rotate(0deg)" }], {
        duration: 520,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
    });
  }, []);

  const animateCustomerStage = useCallback((stage: CustomerStage) => {
    const carWrap = customerCarRef.current;
    const reduced = prefersReducedMotion();

    if (carWrap && typeof carWrap.animate === "function") {
      if (reduced) {
        carWrap.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      } else if (stage === "arriving") {
        carWrap.animate(
          [
            { transform: "translateX(-88px)", opacity: 0.2 },
            { transform: "translateX(0px)", opacity: 1 },
          ],
          { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        );
        carWrap.querySelectorAll<SVGGElement>("[data-wheel]").forEach((w) => {
          if (typeof w.animate === "function") {
            w.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
              duration: 640,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            });
          }
        });
      } else if (stage === "parking") {
        carWrap.animate(
          [
            { transform: "translateX(-34px) translateY(-4px)" },
            { transform: "translateX(4px) translateY(0px)", offset: 0.72 },
            { transform: "translateX(0px) translateY(0px)" },
          ],
          { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        );
        carWrap.querySelectorAll<SVGGElement>("[data-wheel]").forEach((w) => {
          if (typeof w.animate === "function") {
            w.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(140deg)" }], {
              duration: 540,
              easing: "ease-out",
            });
          }
        });
      } else if (stage === "ready") {
        carWrap.animate(
          [{ transform: "scale(0.985)" }, { transform: "scale(1)" }],
          { duration: 320, easing: "ease-out", fill: "both" },
        );
      } else if (stage === "handover") {
        carWrap.animate(
          [{ transform: "translateY(3px)" }, { transform: "translateY(0px)" }],
          { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        );
      }
    }

    if (!reduced && stage === "handover" && sparksRef.current) {
      const sparks = sparksRef.current.querySelectorAll<HTMLSpanElement>("[data-handover-spark]");
      sparks.forEach((el, idx) => {
        const s = HANDOVER_SPARKS[idx];
        if (!s || typeof el.animate !== "function") return;
        const midX = Math.round(s.dx * 0.6);
        const midY = Math.round(s.dy * 0.6);
        el.animate(
          [
            { transform: "translate(0px, 8px) scale(0.3)", opacity: 0 },
            {
              transform: "translate(" + midX + "px, " + midY + "px) scale(1)",
              opacity: 1,
              offset: 0.4,
            },
            {
              transform: "translate(" + s.dx + "px, " + s.dy + "px) scale(0.25)",
              opacity: 0,
            },
          ],
          {
            duration: 840,
            delay: idx * 35,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both",
          },
        );
      });
    }
  }, []);

  const openSheet = useCallback(() => {
    setSheetOpen(true);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const panel = sheetPanelRef.current;
    if (panel && typeof panel.animate === "function") {
      if (prefersReducedMotion()) {
        panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      } else {
        panel.animate(
          [
            { transform: "translateY(100%)", opacity: 0.7 },
            { transform: "translateY(0%)", opacity: 1 },
          ],
          { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        );
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  useEffect(() => {
    if (activeTab === "spotlight") {
      animateSpotlightDriveIn();
    } else if (activeTab === "customer") {
      animateCustomerStage(customerStage);
    }
  }, [activeTab, selectedCar, customerStage, animateSpotlightDriveIn, animateCustomerStage]);

  const handleReplay = () => {
    if (activeTab === "goal") {
      animateGoalCompletion();
    } else if (activeTab === "spotlight") {
      animateSpotlightDriveIn();
    } else if (activeTab === "customer") {
      animateCustomerStage(customerStage);
    } else if (activeTab === "phone") {
      setSheetOpen(false);
      requestAnimationFrame(() => setSheetOpen(true));
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = TABS[nextIdx];
    setActiveTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  const activeTabMeta = TABS.find((t) => t.id === activeTab)!;
  const activeCar = STOCK_CARS.find((c) => c.id === selectedCar)!;
  const activeStage = CUSTOMER_STAGES.find((s) => s.id === customerStage)!;

  return (
    <section
      id="v2-preview"
      aria-labelledby="v2-preview-heading"
      className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-amber)]">
          WHAT&apos;S NEW IN V2
        </p>
        <h2
          id="v2-preview-heading"
          className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl"
        >
          Forecourt v2 has landed.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
          Same floor jobs, cleaner screens, and a few quiet touches that make a busy showroom feel
          easier to run. Switch between light and dark, see how close you are to target straight
          away, and let buyers check their own order instead of ringing in.
        </p>
        <p className="mt-3 text-[13px] font-medium text-subtle">
          Running internally now. Coming to the sample demo desk next.
        </p>
      </div>

      <div className="v2-outer mt-8 p-4 sm:mt-10 sm:p-6">
        {/* Top bar inside outer card */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <img
              src="/brand/mark-dark.svg"
              alt=""
              width={32}
              height={32}
              decoding="async"
              aria-hidden="true"
              className="size-8 shrink-0"
            />
            <span className="text-sm font-semibold tracking-tight text-fg">
              Kestrel Motor Group
            </span>
            <span className="rounded-full border border-[#2f322f] bg-[#1a1d1a] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
              V2 PREVIEW, SAMPLE DATA
            </span>
          </div>

          <button
            type="button"
            data-testid="v2-theme-toggle"
            aria-pressed={theme === "light"}
            onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-full border border-[#2f322f] bg-[#1a1d1a] px-4 text-xs font-medium text-fg transition-colors hover:border-[var(--color-amber-line)] sm:self-auto"
          >
            {theme === "dark" ? (
              <>
                <Sun aria-hidden="true" className="size-4 text-[var(--color-amber)]" />
                <span>Switch to light</span>
              </>
            ) : (
              <>
                <Moon aria-hidden="true" className="size-4 text-[var(--color-amber)]" />
                <span>Switch to dark</span>
              </>
            )}
          </button>
        </div>

        {/* 4 clickable tabs */}
        <div
          role="tablist"
          aria-label="Forecourt v2 preview views"
          className="v2-tablist mt-4 flex flex-nowrap gap-2 overflow-x-auto pb-1 snap-x snap-mandatory"
        >
          {TABS.map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={"v2-tab-" + tab.id}
                data-testid={"v2-tab-" + tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={"v2-panel-" + tab.id}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  "inline-flex min-h-[44px] shrink-0 snap-start items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors",
                  selected
                    ? "border-[var(--color-amber)] bg-[var(--color-amber)] text-[#20160a]"
                    : "border-[#2a2c2a] bg-[#1a1c1a] text-muted hover:text-fg",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Inner preview frame */}
        <div
          data-testid="v2-preview-frame"
          data-v2-theme={theme}
          className="v2-frame mt-4 p-4 sm:p-6"
        >
          {/* TAB 1: GOAL RING */}
          {activeTab === "goal" && (
            <div
              id="v2-panel-goal"
              role="tabpanel"
              aria-labelledby="v2-tab-goal"
              className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
            >
              <div className="v2-card flex flex-col items-center p-5 text-center sm:flex-row sm:items-center sm:gap-7 sm:p-6 sm:text-left">
                <div className="relative flex size-[176px] shrink-0 items-center justify-center">
                  <svg
                    viewBox="0 0 180 180"
                    className="size-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="90"
                      cy="90"
                      r={ringRadius}
                      fill="none"
                      stroke="var(--v2-track)"
                      strokeWidth="12"
                    />
                    <circle
                      ref={ringRef}
                      cx="90"
                      cy="90"
                      r={ringRadius}
                      fill="none"
                      stroke="#d9a24b"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>

                  <div
                    ref={burstContainerRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                  >
                    {BURST_PARTICLES.map((p) => (
                      <span
                        key={p.id}
                        data-burst-dot="1"
                        style={{
                          width: p.size + "px",
                          height: p.size + "px",
                          backgroundColor: p.colour,
                          opacity: 0,
                        }}
                        className="absolute left-1/2 top-1/2 rounded-full"
                      />
                    ))}
                  </div>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      data-testid="v2-goal-count"
                      className="text-2xl font-semibold tracking-tight"
                    >
                      {deliveries} of 10
                    </span>
                    <span className="mt-0.5 text-xs" style={{ color: "var(--v2-muted)" }}>
                      {deliveries >= 10 ? "Target reached" : "1 left to target"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex-1 sm:mt-0">
                  <p
                    className="font-mono text-[11px] uppercase tracking-[0.12em]"
                    style={{ color: "var(--v2-muted)" }}
                  >
                    Overview
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">
                    Monthly handovers
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                    Every seat sees how the floor is tracking for the month without exposing
                    dealership profit figures.
                  </p>
                  <div className="mt-4">
                    <button
                      type="button"
                      data-testid="v2-log-delivery"
                      onClick={animateGoalCompletion}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#d9a24b] px-5 text-sm font-semibold text-[#20160a] transition-opacity hover:opacity-90"
                    >
                      Log a sample delivery
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                {[
                  { label: "Cars on site", value: "18" },
                  { label: "Ready for handover", value: "4" },
                  { label: "Photos signed off", value: "14" },
                ].map((stat) => (
                  <div key={stat.label} className="v2-card p-4">
                    <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                      {stat.label}
                    </p>
                    <p className="mt-1 text-2xl font-semibold tracking-tight">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: CAR SPOTLIGHT */}
          {activeTab === "spotlight" && (
            <div
              id="v2-panel-spotlight"
              role="tabpanel"
              aria-labelledby="v2-tab-spotlight"
              className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]"
            >
              <div className="flex flex-col gap-3">
                {STOCK_CARS.map((car) => {
                  const isSelected = car.id === selectedCar;
                  return (
                    <button
                      key={car.id}
                      type="button"
                      data-testid={"v2-car-" + car.id}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedCar(car.id)}
                      style={{
                        borderColor: isSelected ? "#d9a24b" : "var(--v2-border)",
                      }}
                      className="v2-card flex min-h-[68px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: car.paintHex }}
                          className="size-4 shrink-0 rounded-full border border-white/25"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{car.name}</p>
                          <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                            {car.status} · {car.location}
                          </p>
                        </div>
                      </div>
                      <div className="w-20 shrink-0">
                        <CarSilhouette kind={car.id} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="v2-card overflow-hidden">
                <div
                  data-testid="v2-spotlight-header"
                  data-car={activeCar.id}
                  style={{ backgroundColor: activeCar.paintHex }}
                  className="v2-spotlight-banner p-5 text-[#f6f3ec]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f6f3ec]/80">
                      Paint match · {activeCar.paintLabel}
                    </span>
                    <span className="rounded-full bg-black/25 px-2.5 py-1 text-xs font-medium">
                      {activeCar.location}
                    </span>
                  </div>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">{activeCar.name}</h3>
                  <div ref={spotlightCarRef} className="mx-auto mt-4 max-w-[260px] py-2">
                    <CarSilhouette kind={activeCar.id} onBanner />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                  <div>
                    <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                      Current status
                    </p>
                    <p className="mt-0.5 text-sm font-semibold">{activeCar.status}</p>
                  </div>
                  <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                    {activeCar.handoverNote}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CUSTOMER VIEW */}
          {activeTab === "customer" && (
            <div
              id="v2-panel-customer"
              role="tabpanel"
              aria-labelledby="v2-tab-customer"
              className="v2-card p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p
                    className="font-mono text-[11px] uppercase tracking-[0.12em]"
                    style={{ color: "var(--v2-muted)" }}
                  >
                    Customer view · Kestrel Motor Group
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">
                    Welcome back, Sam
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: "var(--v2-muted)" }}>
                    Slate Grey Estate · {activeStage.detail}
                  </p>
                </div>
                <span
                  data-testid="v2-customer-stage-badge"
                  className="rounded-full bg-[#d9a24b]/20 px-3 py-1 text-xs font-semibold text-[#d9a24b]"
                >
                  {activeStage.label}
                </span>
              </div>

              {/* Animated stage box */}
              <div
                style={{
                  borderColor: "var(--v2-border)",
                  backgroundColor: "var(--v2-bg)",
                }}
                className="relative mt-5 overflow-hidden rounded-[20px] border px-4 pb-6 pt-8"
              >
                <div
                  aria-hidden="true"
                  style={{
                    borderColor: "var(--v2-bay-line)",
                    opacity: customerStage === "parking" || customerStage === "ready" ? 1 : 0.35,
                  }}
                  className="pointer-events-none absolute inset-x-10 bottom-4 h-3 rounded-b-lg border-x-2 border-b-2 transition-opacity"
                />

                <div
                  ref={sparksRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                >
                  {HANDOVER_SPARKS.map((s) => (
                    <span
                      key={s.id}
                      data-handover-spark="1"
                      style={{
                        left: s.x + "%",
                        top: s.y + "%",
                        backgroundColor: s.colour,
                        opacity: 0,
                      }}
                      className="absolute size-2 rounded-full"
                    />
                  ))}
                </div>

                <div ref={customerCarRef} className="mx-auto max-w-[270px]">
                  <CarSilhouette
                    kind="estate"
                    headlightsOn={customerStage === "ready" || customerStage === "handover"}
                  />
                </div>
              </div>

              {/* 4 stage buttons */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CUSTOMER_STAGES.map((stage) => {
                  const active = stage.id === customerStage;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      data-testid={"v2-stage-" + stage.id}
                      aria-pressed={active}
                      onClick={() => setCustomerStage(stage.id)}
                      style={{
                        borderColor: active ? "#d9a24b" : "var(--v2-border)",
                      }}
                      className={cn(
                        "inline-flex min-h-[44px] items-center justify-center rounded-full border px-3 text-xs font-semibold transition-colors sm:text-sm",
                        active ? "bg-[#d9a24b] text-[#20160a]" : "",
                      )}
                    >
                      {stage.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: PHONE SHEETS */}
          {activeTab === "phone" && (
            <div id="v2-panel-phone" role="tabpanel" aria-labelledby="v2-tab-phone">
              <div
                style={{
                  borderColor: "var(--v2-border)",
                  backgroundColor: "var(--v2-card)",
                }}
                className="relative mx-auto overflow-hidden rounded-[20px] border sm:max-w-[390px] sm:rounded-[28px]"
              >
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <img
                        src="/brand/mark-dark.svg"
                        alt=""
                        width={24}
                        height={24}
                        aria-hidden="true"
                        className="size-6 shrink-0"
                      />
                      <span className="text-xs font-semibold">Kestrel Motor Group</span>
                    </div>
                    <span className="v2-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]">
                      Today
                    </span>
                  </div>

                  <div
                    style={{
                      borderColor: "var(--v2-border)",
                      backgroundColor: "var(--v2-bg)",
                    }}
                    className="mt-4 rounded-[20px] border p-4"
                  >
                    <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                      Next handover · 14:30
                    </p>
                    <p className="mt-1 text-base font-semibold">Sam · Slate Grey Estate</p>
                    <p className="mt-1 text-xs" style={{ color: "var(--v2-muted)" }}>
                      Bay 4 · Valet done, keys at handover desk
                    </p>
                  </div>

                  <p
                    data-testid="v2-sheet-feedback"
                    className="mt-3 flex items-center gap-1.5 text-xs"
                    style={{ color: "var(--v2-muted)" }}
                  >
                    <Check aria-hidden="true" className="size-3.5 shrink-0 text-[#d9a24b]" />
                    <span>{sheetFeedback}</span>
                  </p>

                  <button
                    type="button"
                    data-testid="v2-quick-update"
                    onClick={openSheet}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#d9a24b] px-4 text-sm font-semibold text-[#20160a] transition-opacity hover:opacity-90"
                  >
                    Quick update
                  </button>
                </div>

                {/* Slide-up composer sheet */}
                {sheetOpen && (
                  <div
                    data-testid="v2-sheet-backdrop"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) setSheetOpen(false);
                    }}
                    className="absolute inset-0 z-10 flex items-end bg-black/55"
                  >
                    <div
                      ref={sheetPanelRef}
                      role="dialog"
                      aria-modal="true"
                      aria-label="Quick update actions"
                      data-testid="v2-sheet-panel"
                      style={{
                        backgroundColor: "var(--v2-card)",
                        borderColor: "var(--v2-border)",
                      }}
                      className="w-full rounded-t-[20px] border-t px-4 pb-5 pt-1 shadow-2xl"
                    >
                      <button
                        type="button"
                        data-testid="v2-sheet-handle"
                        aria-label="Close quick update sheet"
                        onClick={() => setSheetOpen(false)}
                        className="mx-auto flex min-h-[44px] w-full items-center justify-center"
                      >
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: "var(--v2-muted)" }}
                          className="h-1.5 w-11 rounded-full opacity-50"
                        />
                      </button>

                      <p className="text-xs font-semibold" style={{ color: "var(--v2-muted)" }}>
                        Quick update · Sam
                      </p>

                      <div className="mt-3 flex flex-col gap-2">
                        {[
                          {
                            id: "message",
                            label: "Message buyer",
                            done: "Sample update message sent to Sam.",
                          },
                          {
                            id: "stage",
                            label: "Update stage",
                            done: "Order moved to Handover day.",
                          },
                          {
                            id: "note",
                            label: "Add note",
                            done: "Handover note saved on the desk.",
                          },
                        ].map((action) => (
                          <button
                            key={action.id}
                            type="button"
                            data-testid={"v2-sheet-" + action.id}
                            onClick={() => {
                              setSheetFeedback(action.done);
                              setSheetOpen(false);
                            }}
                            style={{
                              borderColor: "var(--v2-border)",
                              backgroundColor: "var(--v2-bg)",
                            }}
                            className="inline-flex min-h-[44px] w-full items-center justify-between rounded-[14px] border px-4 text-sm font-medium transition-colors hover:border-[#d9a24b]"
                          >
                            <span>{action.label}</span>
                            <span className="text-xs text-[#d9a24b]">Tap</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer row inside outer card */}
        <div className="mt-4 flex flex-col gap-4 border-t border-[#252625] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="text-sm leading-relaxed text-muted">{activeTabMeta.caption}</p>
            <button
              type="button"
              data-testid="v2-replay-motion"
              onClick={handleReplay}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#2f322f] bg-[#1a1d1a] px-4 text-xs font-medium text-fg transition-colors hover:border-[var(--color-amber-line)]"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              <span>Replay motion</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-subtle">
              Built on Kestrel sample data. Public demo desk gets v2 next.
            </p>
            <Button className="cta-amber min-h-[44px] w-full rounded-full sm:w-auto" asChild>
              <a
                href={DEMO_BOOKING_URL}
                target="_blank"
                rel="noopener"
                aria-label="Book a 15 minute look (opens the booking page in a new tab)"
              >
                <CalendarDays aria-hidden="true" className="size-4" />
                Book a 15 minute look
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
