import type { ReactNode } from "react";
import {
  CalendarCheck2,
  CarFront,
  Check,
  ClipboardList,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Plus,
  RefreshCw,
  StickyNote,
  Sun,
  Users,
} from "lucide-react";

/** Generic estate/touring car profile SVG (fictional Kestrel silhouette, zero real makes). */
function KestrelCarSilhouette({
  className = "w-full h-auto",
  variant = "dark",
}: {
  className?: string;
  variant?: "dark" | "light";
}) {
  const bodyFill = variant === "dark" ? "#26282e" : "#22242a";
  const bodyStroke = variant === "dark" ? "rgba(238,238,232,0.22)" : "rgba(17,18,20,0.18)";
  const windowFill = variant === "dark" ? "#14161a" : "#3a3e47";
  const wheelFill = variant === "dark" ? "#0f1013" : "#15171b";
  const rimStroke = "#d9a24b";

  return (
    <svg
      viewBox="0 0 260 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      {/* Subtle studio floor glow */}
      <ellipse cx="130" cy="89" rx="108" ry="8" fill="rgba(217,162,75,0.16)" />
      {/* Body shell */}
      <path
        d="M26 67 C26 58, 34 52, 48 49 L82 42 L108 24 C118 18, 134 16, 158 16 L194 17 C207 18, 217 26, 224 41 L237 47 C244 50, 248 56, 248 64 L248 73 C248 77, 244 79, 239 79 L219 79 C216 66, 205 58, 192 58 C179 58, 168 66, 165 79 L95 79 C92 66, 81 58, 68 58 C55 58, 44 66, 41 79 L32 79 C28 79, 26 76, 26 72 Z"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="1.5"
      />
      {/* Cabin windows */}
      <path
        d="M96 42 L117 26 C124 22, 134 21, 149 21 L153 42 Z"
        fill={windowFill}
      />
      <path
        d="M159 21 L190 22 C199 22, 207 28, 213 41 L159 42 Z"
        fill={windowFill}
      />
      {/* Amber side accent line */}
      <path
        d="M44 55 L228 53"
        stroke="rgba(217,162,75,0.45)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Headlight & taillight */}
      <path d="M236 52 L246 55" stroke="#d9a24b" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M28 56 L36 55" stroke="#c9897a" strokeWidth="2.4" strokeLinecap="round" />
      {/* Wheels */}
      <g>
        <circle cx="68" cy="79" r="15.5" fill={wheelFill} stroke={bodyStroke} strokeWidth="1.5" />
        <circle cx="68" cy="79" r="7.5" fill="none" stroke={rimStroke} strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="68" cy="79" r="2.2" fill={rimStroke} />
      </g>
      <g>
        <circle cx="192" cy="79" r="15.5" fill={wheelFill} stroke={bodyStroke} strokeWidth="1.5" />
        <circle cx="192" cy="79" r="7.5" fill="none" stroke={rimStroke} strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="192" cy="79" r="2.2" fill={rimStroke} />
      </g>
    </svg>
  );
}

/** Shared Before / After comparison shell. */
export function ComparisonSection({
  id,
  index,
  eyebrow,
  title,
  summary,
  beforeNote,
  afterNote,
  before,
  after,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  summary: string;
  beforeNote: string;
  afterNote: string;
  before: ReactNode;
  after: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-28 border-t border-line py-12 sm:py-16"
    >
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d9a24b]">
          {index} · {eyebrow}
        </p>
        <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{summary}</p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* Before · v1 */}
        <div className="flex flex-col rounded-[24px] border border-line bg-[#101210] p-4 sm:p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border border-line bg-elevated px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Before · v1
            </span>
            <span className="text-[12px] text-subtle">{beforeNote}</span>
          </div>
          <div className="flex-1">{before}</div>
        </div>

        {/* After · v2 */}
        <div className="flex flex-col rounded-[24px] border border-[#d9a24b]/35 bg-[#141614] p-4 sm:p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border border-[#d9a24b]/40 bg-[#d9a24b]/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#d9a24b]">
              After · v2
            </span>
            <span className="text-[12px] text-fg/80">{afterNote}</span>
          </div>
          <div className="flex-1">{after}</div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Calm workspace & light/dark surfaces                                    */
/* -------------------------------------------------------------------------- */

export function WorkspaceBeforeMock() {
  return (
    <div className="flex h-full flex-col justify-between rounded-[16px] border border-white/10 bg-[#0c0d0c] p-3.5 text-left text-[12px] text-muted">
      <div>
        {/* Dense top-heavy menu */}
        <div className="flex flex-wrap gap-1 border-b border-white/10 pb-2.5 text-[10.5px]">
          {["Dashboard", "Stock", "Orders", "Handovers", "Valet", "Keys", "Reports"].map(
            (tab, i) => (
              <span
                key={tab}
                className={
                  i === 0
                    ? "rounded bg-white/12 px-2 py-1 font-medium text-fg"
                    : "rounded border border-white/8 px-2 py-1 text-subtle"
                }
              >
                {tab}
              </span>
            ),
          )}
        </div>
        {/* Flat competing cards */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { label: "Delivered", val: "10" },
            { label: "In prep", val: "6" },
            { label: "Keys out", val: "4" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded border border-white/12 bg-[#141614] p-2.5"
            >
              <p className="text-[10px] uppercase tracking-wider text-subtle">{stat.label}</p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-fg">
                {stat.val}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-2.5 space-y-1.5">
          {[
            "KS26 MGR · Sam Patel · Handover 10:30 · Status: Check valet",
            "KS26 HVR · Claire Bennett · Photos needed · Keys: Bay 2",
            "KS26 KST · Liam Morris · Ready · Waiting reception",
          ].map((row) => (
            <div
              key={row}
              className="truncate rounded border border-white/8 bg-[#121312] px-2.5 py-2 text-[11px] text-muted"
            >
              {row}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 border-t border-white/8 pt-2.5 text-[11px] text-subtle">
        Dark-only flat boxes with top-heavy tabs that blur together by afternoon.
      </p>
    </div>
  );
}

export function WorkspaceAfterMock() {
  const railItems = [
    { label: "Overview", icon: LayoutDashboard, active: true },
    { label: "Day", icon: CalendarCheck2, active: false },
    { label: "Orders", icon: ClipboardList, active: false },
    { label: "Stock", icon: CarFront, active: false },
    { label: "Team", icon: Users, active: false },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e7e1d4]/25 bg-[#F6F3EC] text-[#111214]">
      <div className="flex flex-1">
        {/* Signature fixed dark icon rail (compact on narrow phones, 88px on sm+) */}
        <div className="flex w-[64px] shrink-0 flex-col items-center gap-2 bg-[#141518] px-1.5 py-3 text-[#eeeee8] sm:w-[88px] sm:px-2">
          <div className="flex size-10 items-center justify-center rounded-[14px] border border-white/10 bg-[#1d1f24] sm:size-11">
            <img
              src="/brand/mark-dark.svg"
              alt=""
              width={26}
              height={26}
              aria-hidden
              className="size-6 sm:size-7"
            />
          </div>
          <div className="mt-1 flex w-full flex-col gap-1">
            {railItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={
                    item.active
                      ? "flex flex-col items-center justify-center gap-0.5 rounded-[12px] bg-[#d9a24b]/20 py-1.5 text-[#d9a24b]"
                      : "flex flex-col items-center justify-center gap-0.5 rounded-[12px] py-1.5 text-[#969891]"
                  }
                >
                  <Icon aria-hidden className="size-3.5" />
                  <span className="text-[9.5px] font-medium leading-none sm:text-[10.5px]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Warm cream workspace */}
        <div className="min-w-0 flex-1 p-3 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#6d6a62]">
                Thu 26 Nov · Kestrel Lane
              </p>
              <p className="mt-0.5 text-[18px] font-bold tracking-[-0.025em] text-[#111214] sm:text-[21px]">
                Good morning, Hannah
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-flex size-7 items-center justify-center rounded-full border border-[#e3dccd] bg-white text-[#524f47]"
              >
                <Sun className="size-3.5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#d9a24b] px-2.5 py-1 text-[10.5px] font-semibold text-[#20160a]">
                <Plus aria-hidden className="size-3" />
                New order
              </span>
            </div>
          </div>

          {/* Signature dark Hero Target Card with amber glow + contour wave lines */}
          <div className="v2-hero-card mt-3 flex items-center justify-between gap-3 rounded-[20px] p-3.5 text-[#eeeee8] sm:p-4">
            <div className="relative z-10 min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d9a24b]">
                Monthly handovers
              </p>
              <p className="mt-1 text-[30px] font-bold leading-none tracking-tight tabular-nums sm:text-[36px]">
                10 <span className="text-[15px] font-medium text-[#969891]">of 10</span>
              </p>
              <p className="mt-1.5 text-[11px] text-[#b4b5ae]">
                Target met · Kestrel Motor Group
              </p>
            </div>
            {/* 72x72 SVG Goal Ring */}
            <div className="relative z-10 shrink-0">
              <svg
                width="64"
                height="64"
                viewBox="0 0 72 72"
                className="sm:size-[72px]"
                aria-hidden
              >
                <circle
                  cx="36"
                  cy="36"
                  r="29"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="6"
                />
                <circle
                  cx="36"
                  cy="36"
                  r="29"
                  fill="none"
                  stroke="#d9a24b"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="182.2"
                  strokeDashoffset="0"
                  transform="rotate(-90 36 36)"
                />
                <path
                  d="M26 36.5 L33 43.5 L47 29.5"
                  fill="none"
                  stroke="#d9a24b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* 2-column white stat cards + low-glare dark mode swatch */}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="rounded-[14px] border border-[#e7e1d4] bg-white px-3 py-2.5">
              <p className="text-[10px] font-medium text-[#6d6a62]">Due today</p>
              <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#111214]">4</p>
            </div>
            <div className="rounded-[14px] border border-[#e7e1d4] bg-white px-3 py-2.5">
              <p className="text-[10px] font-medium text-[#6d6a62]">Keys at desk</p>
              <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#111214]">2 ready</p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[14px] bg-[#111214] px-3 py-2 text-[10.5px] text-[#eeeee8]">
            <span className="inline-flex items-center gap-1.5">
              <Moon aria-hidden className="size-3 text-[#d9a24b]" />
              Low-glare dark mode (#111214) included
            </span>
            <span className="rounded-full border border-white/12 px-2 py-0.5 text-[9.5px] text-[#b4b5ae]">
              1 tap switch
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Day Review handover cards                                               */
/* -------------------------------------------------------------------------- */

export function DayReviewBeforeMock() {
  return (
    <div className="flex h-full flex-col justify-between rounded-[16px] border border-white/10 bg-[#0c0d0c] p-3.5 text-left text-[12px]">
      <div className="space-y-2.5">
        <div className="rounded border border-white/10 bg-[#141614] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-fg">KS26 MGR · Sam Patel</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-muted">
              10:30
            </span>
          </div>
          <p className="mt-1 text-[11px] text-subtle">Slate Grey Estate · Status: In prep</p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { tab: "Valet tab", note: "Last updated yesterday" },
            { tab: "Key log", note: "Check reception board" },
            { tab: "Workshop", note: "Call bay 3 for plates" },
          ].map((box) => (
            <div
              key={box.tab}
              className="rounded border border-dashed border-white/15 bg-[#111311] p-2.5"
            >
              <p className="text-[10.5px] font-medium text-fg">{box.tab}</p>
              <p className="mt-1 text-[10.5px] text-subtle">{box.note}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 border-t border-white/8 pt-2.5 text-[11px] text-subtle">
        Four separate checks across tabs and phone calls right before collection.
      </p>
    </div>
  );
}

export function DayReviewAfterMock() {
  const checks = [
    { item: "Valet", detail: "Finished 09:15" },
    { item: "Fuel & mats", detail: "Fitted in bay 3" },
    { item: "Number plates", detail: "Front and rear fitted" },
    { item: "Keys at reception", detail: "Hook 14 · Both keys" },
  ];

  return (
    <div className="overflow-hidden rounded-[20px] border border-white/12 bg-[#141518] text-[#eeeee8]">
      {/* Dark Hero Handover split */}
      <div className="v2-hero-card grid grid-cols-1 items-center gap-3 p-4 sm:grid-cols-[1fr_42%]">
        <div className="relative z-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d9a24b]">
            Next handover · Day Review
          </p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-[36px] font-bold leading-none tracking-tight tabular-nums sm:text-[42px]">
              10:30
            </span>
            <span className="rounded-full border border-[#d9a24b]/40 bg-[#d9a24b]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#d9a24b]">
              In 42 mins
            </span>
          </div>
          <p className="mt-2 text-[13.5px] font-medium text-[#eeeee8]">
            Sam Patel · Slate Grey Estate
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-[#969891]">KS26 MGR</p>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[190px]">
          <KestrelCarSilhouette variant="dark" />
        </div>
      </div>

      {/* Full-width amber readiness bar + expanded 4-check list */}
      <div className="border-t border-[#d9a24b]/30 bg-[#d9a24b]/14 px-4 py-2.5">
        <div className="flex items-center justify-between text-[12px] font-semibold text-[#d9a24b]">
          <span>4 of 4 checks ready</span>
          <span className="text-[11px] font-medium text-[#eeeee8]/80">Handover ready</span>
        </div>
      </div>

      <div className="space-y-1.5 bg-[#111214] p-3">
        {checks.map((c) => (
          <div
            key={c.item}
            className="flex items-center justify-between gap-2 rounded-[14px] border border-white/8 bg-[#181a1f] px-3 py-2 text-[12px]"
          >
            <span className="inline-flex items-center gap-2 font-medium text-[#eeeee8]">
              <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#d9a24b] text-[#20160a]">
                <Check aria-hidden className="size-2.5 stroke-[3]" />
              </span>
              {c.item}
            </span>
            <span className="text-[11px] text-[#969891]">{c.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Vehicle Spotlight stage                                                 */
/* -------------------------------------------------------------------------- */

export function SpotlightBeforeMock() {
  const rows = [
    ["KS26 MGR", "Kestrel Touring", "Deep Blue", "£28,995", "Ready"],
    ["KS26 HVR", "Kestrel Hatch", "Silver", "£21,450", "Photos"],
    ["KS26 KST", "Kestrel Estate", "Slate Grey", "£26,200", "Valet"],
    ["KS26 LNE", "Kestrel Touring", "Warm White", "£29,400", "Workshop"],
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-[16px] border border-white/10 bg-[#0c0d0c] p-3.5 text-left">
      <div className="overflow-hidden rounded border border-white/10">
        <div className="grid grid-cols-[76px_1fr_72px_58px] gap-2 border-b border-white/10 bg-[#141614] px-2.5 py-2 text-[10px] font-medium uppercase tracking-wider text-subtle">
          <span>Plate</span>
          <span>Vehicle</span>
          <span className="text-right">Price</span>
          <span className="text-right">Stage</span>
        </div>
        <div className="divide-y divide-white/8">
          {rows.map(([plate, model, colour, price, stage]) => (
            <div
              key={plate}
              className="grid grid-cols-[76px_1fr_72px_58px] items-center gap-2 px-2.5 py-2.5 text-[11px] text-muted"
            >
              <span className="font-mono text-fg">{plate}</span>
              <span className="truncate">
                {model} · {colour}
              </span>
              <span className="text-right font-mono tabular-nums text-fg">{price}</span>
              <span className="text-right text-[10.5px] text-subtle">{stage}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 border-t border-white/8 pt-2.5 text-[11px] text-subtle">
        Every car looks identical in a flat spreadsheet list until you dig into sub-screens.
      </p>
    </div>
  );
}

export function SpotlightAfterMock() {
  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* 23px-radius dark Vehicle Spotlight Hero */}
      <div className="v2-hero-card rounded-[23px] border border-white/12 p-4 text-[#eeeee8] sm:p-5">
        <div className="relative z-10 grid grid-cols-1 items-center gap-4 sm:grid-cols-[51%_1fr]">
          <div className="flex flex-col items-center justify-center rounded-[16px] bg-black/25 px-3 py-4">
            <KestrelCarSilhouette variant="dark" className="w-full max-w-[210px]" />
          </div>
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#d9a24b]">
              In stock · Bay 4
            </p>
            <p className="mt-1 text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#eeeee8]">
              Kestrel Touring
            </p>
            <p className="mt-0.5 text-[13px] text-[#b4b5ae]">SE Hybrid · Deep Blue</p>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {/* Pale cream UK-style fictional plate chip */}
              <span className="inline-flex items-center rounded-[8px] border border-[#d6c99b] bg-[#f4eccd] px-2.5 py-1 font-mono text-[12px] font-bold tracking-[0.06em] text-[#171612]">
                KS26 MGR
              </span>
              <span className="text-[20px] font-bold tabular-nums text-[#eeeee8]">
                £28,995
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Key prep and locator pills underneath */}
      <div className="flex flex-wrap gap-2">
        {[
          { icon: Check, text: "Photos complete" },
          { icon: KeyRound, text: "Keys: Hook 14" },
          { icon: CalendarCheck2, text: "Valet: Ready" },
          { icon: Users, text: "Hannah Reid" },
        ].map((pill) => {
          const Icon = pill.icon;
          return (
            <span
              key={pill.text}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#1b1d1b] px-3 py-1.5 text-[11.5px] font-medium text-fg"
            >
              <Icon aria-hidden className="size-3.5 text-[#d9a24b]" />
              {pill.text}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Customer view handover journey                                          */
/* -------------------------------------------------------------------------- */

export function CustomerViewBeforeMock() {
  return (
    <div className="flex h-full flex-col justify-between rounded-[16px] border border-white/10 bg-[#0c0d0c] p-4 text-left text-[12px]">
      <div className="space-y-3">
        <div className="rounded border border-white/10 bg-[#141614] p-3.5">
          <p className="font-mono text-[11px] text-subtle">Order #4082</p>
          <p className="mt-1.5 text-[13px] font-medium text-fg">Status: Prepared</p>
          <p className="mt-1 text-[11.5px] text-muted">
            Contact the dealership for collection timing and updates.
          </p>
        </div>
        <div className="rounded border border-dashed border-white/12 bg-[#111311] px-3 py-2.5 text-[11.5px] text-subtle">
          Buyer still rings reception to ask if 10:30 is confirmed and whether the car is ready.
        </div>
      </div>
      <p className="mt-3 border-t border-white/8 pt-2.5 text-[11px] text-subtle">
        Bare status text gives no reassurance on handover morning.
      </p>
    </div>
  );
}

export function CustomerViewAfterMock() {
  const steps = [
    { label: "Prepared", done: true, active: false },
    { label: "Ready", done: true, active: false },
    { label: "Handover day", done: false, active: true },
  ];

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-[20px] border border-[#e7e1d4]/25 bg-[#F6F3EC] p-4 text-[#111214]">
      {/* Minimal buyer tracker top bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#e7e1d4] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#141518] text-[11px] font-semibold text-[#d9a24b]">
            HR
          </span>
          <div>
            <p className="text-[12px] font-semibold leading-tight text-[#111214]">
              Liam Morris · Kestrel Lane
            </p>
            <p className="text-[10.5px] text-[#6d6a62]">Salesperson: Hannah Reid</p>
          </div>
        </div>
        <span className="rounded-full border border-[#d9a24b]/40 bg-[#d9a24b]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7a5414]">
          Customer view
        </span>
      </div>

      {/* Illuminated handover journey card */}
      <div className="mt-3 rounded-[18px] border border-[#e7e1d4] bg-white p-3.5 text-center">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7a5414]">
          Your Kestrel Touring · KS26 MGR
        </p>
        <p className="mt-1 text-[17px] font-bold tracking-tight text-[#111214]">
          Ready for handover at 10:30
        </p>
        <div className="mx-auto mt-2 max-w-[200px]">
          <KestrelCarSilhouette variant="light" />
        </div>

        {/* 3-step track */}
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#efeadd] pt-3 text-left">
          {steps.map((s) => (
            <div key={s.label} className="flex items-center gap-1.5">
              <span
                className={
                  s.done
                    ? "inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[#141518] text-[#d9a24b]"
                    : "inline-flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-[#d9a24b] bg-[#d9a24b]/20"
                }
              >
                {s.done ? (
                  <Check aria-hidden className="size-2.5 stroke-[3]" />
                ) : (
                  <span className="size-1.5 rounded-full bg-[#d9a24b]" />
                )}
              </span>
              <span
                className={
                  s.active
                    ? "text-[11px] font-semibold text-[#111214]"
                    : "text-[11px] text-[#6d6a62]"
                }
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[11px] text-[#5c5951]">
        All 4 handover checks complete. See you at reception.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Built for a thumb on the forecourt                                      */
/* -------------------------------------------------------------------------- */

export function MobileBeforeMock() {
  return (
    <div className="flex h-full flex-col items-center justify-between rounded-[16px] border border-white/10 bg-[#0c0d0c] p-4">
      <div className="w-full max-w-[250px] overflow-hidden rounded-[22px] border border-white/15 bg-[#121412] p-2.5 text-left">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/15" />
        <p className="text-[10px] font-medium text-subtle">Desktop table squeezed to 390px</p>
        <div className="mt-2 overflow-hidden rounded border border-white/10 text-[9px] text-muted">
          <div className="grid grid-cols-5 gap-1 bg-white/5 px-1.5 py-1 font-mono">
            <span>Reg</span>
            <span>Mod</span>
            <span>Stg</span>
            <span>Key</span>
            <span>Act</span>
          </div>
          {[
            ["KS26M", "Tour", "Prp", "H14", "Edt"],
            ["KS26H", "Htch", "Pht", "B02", "Edt"],
            ["KS26K", "Est", "Rdy", "Rcp", "Edt"],
          ].map((r) => (
            <div
              key={r[0]}
              className="grid grid-cols-5 gap-1 border-t border-white/8 px-1.5 py-1.5 font-mono"
            >
              {r.map((cell, idx) => (
                <span key={idx} className="truncate">
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[9.5px] text-subtle">
          Scroll sideways to reach actions
        </p>
      </div>
      <p className="mt-3 w-full border-t border-white/8 pt-2.5 text-left text-[11px] text-subtle">
        Tiny tap targets and pinched columns when walking between bays.
      </p>
    </div>
  );
}

export function MobileAfterMock() {
  const navItems = [
    { label: "Home", icon: LayoutDashboard, active: false },
    { label: "Day", icon: CalendarCheck2, active: true },
    { label: "Orders", icon: ClipboardList, active: false },
    { label: "Stock", icon: CarFront, active: false },
    { label: "More", icon: MoreHorizontal, active: false },
  ];

  const sheetActions = [
    { icon: MessageSquare, title: "Message buyer", sub: "Send ready-for-collection update" },
    { icon: RefreshCw, title: "Update stage", sub: "Move to Handed over" },
    { icon: StickyNote, title: "Add note", sub: "Log key hook or bay move" },
  ];

  return (
    <div className="flex h-full flex-col items-center justify-center rounded-[20px] border border-white/10 bg-[#101114] p-4">
      {/* 390px-proportioned phone frame */}
      <div className="flex w-full max-w-[276px] flex-col overflow-hidden rounded-[26px] border border-white/15 bg-[#F6F3EC] text-[#111214] shadow-xl">
        {/* Top context header */}
        <div className="bg-[#e8e3d7] px-3.5 pb-2.5 pt-3">
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-black/15" />
          <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#5c5951]">
            <span>Day Review · Kestrel Lane</span>
            <span className="font-mono">10:30</span>
          </div>
        </div>

        {/* Slide-up Mobile Sheet */}
        <div className="-mt-1.5 rounded-t-[20px] border-t border-[#dfd8c8] bg-white px-3.5 pb-3 pt-2.5">
          <div className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-[#d4cdbe]" />
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-bold text-[#111214]">Quick update</p>
            <span className="rounded bg-[#f4eccd] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#171612]">
              KS26 MGR
            </span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {sheetActions.map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.title}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-[14px] border border-[#e7e1d4] bg-[#F6F3EC] px-3 py-2"
                >
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[#141518] text-[#d9a24b]">
                    <Icon aria-hidden className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold leading-tight text-[#111214]">
                      {act.title}
                    </p>
                    <p className="truncate text-[10px] text-[#6d6a62]">{act.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fixed 78px 5-column bottom bar */}
        <div className="grid h-[64px] grid-cols-5 items-center border-t border-white/10 bg-[#141518] px-1.5 text-[#969891]">
          {navItems.map((n) => {
            const Icon = n.icon;
            return (
              <div
                key={n.label}
                className={
                  n.active
                    ? "flex flex-col items-center justify-center gap-0.5 rounded-full bg-[#d9a24b]/20 py-1.5 text-[#d9a24b]"
                    : "flex flex-col items-center justify-center gap-0.5 py-1.5"
                }
              >
                <Icon aria-hidden className="size-3.5" />
                <span className="text-[9.5px] font-medium leading-none">{n.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
