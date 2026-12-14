---
version: alpha
name: Forecourt-design-system
description: "The current Forecourt.me look, written down: a dark-only marketing site on near-black #0a0b0a with cream #eeeee8 type, soft rounded cards with hairline borders, pill buttons, and amber #d9a24b kept for the main call to action and the Forecourt column of the CRM comparison. The signed-in Office and account screens use a cooler blue-black app shell (#0a0e13) with frosted panels and a slightly lighter amber (#e3a94f). The approved Gauge logo (amber and cream dial with a bold F) is live on the site. Type is Inter throughout, with IBM Plex Mono for small uppercase labels. Voice is plain British motor-trade talk."

colors:
  # Marketing site (src/styles.css @theme, confirmed in the live stylesheet)
  bg: "#0a0b0a"
  bg-2: "#101210"
  surface: "#141614"
  elevated: "#1b1d1b"
  fg: "#eeeee8"
  muted: "#969891"
  subtle: "#858780"
  line: "#252625"
  line-strong: "#3c3d3b"
  accent: "#c8ccd4"
  accent-fg: "#0a0b0a"
  # The single marketing amber. Used everywhere outside the signed-in app.
  amber: "#d9a24b"
  amber-ink: "#20160a"
  amber-hover: "#dead61"
  amber-soft: "#eacc9c"
  amber-wash: "rgba(217, 162, 75, 0.14)"
  amber-line: "rgba(217, 162, 75, 0.38)"
  ok: "#8fbf9a"
  warn: "#d9a24b"
  bad: "#c9897a"
  step-upcoming: "#6a6c66"
  whatsapp: "#25d366"
  # Signed-in app shell: Office and account (styles.css :root --fc-*)
  app-bg: "#0a0e13"
  app-bg-2: "#121a24"
  app-solid: "#151c26"
  app-solid-2: "#1b2430"
  app-text: "#ffffff"
  app-text-dim: "#c3cbd3"
  app-text-faint: "#8a97a3"
  app-amber: "#e3a94f"
  app-amber-ink: "#22170a"
  app-live: "#5cc27c"
  app-danger: "#e2735f"
  app-focus: "#4f86e8"
  app-rail-teal: "#2fb3a6"
  app-rail-violet: "#8c7be6"
  app-rail-slate: "#6b7a8c"
  # Desk and showcase mock-ups embedded in marketing pages (.desk-shell)
  desk-shell-bg: "#0b0f14"
  desk-emerald: "#4ba82e"
  # Home scenes and desk mock-ups: tones used inside the product scenes
  scene-green-bright: "#83dc67"
  scene-green-soft: "#a8ec8c"
  scene-green-mint: "#c5f0b0"
  scene-green-pale: "#b7ef9c"
  scene-green-ink-light: "#f3fff0"
  scene-green-done: "#93d97d"
  scene-green-toggle: "#3fae6a"
  scene-blue-disc: "#4c7ed8"
  scene-slate: "#222b35"
  scene-slate-2: "#2b3a4c"
  scene-card-dark: "#10161d"
  scene-error-text: "#f3b4b4"
  scene-error-wash: "rgba(220, 80, 80, 0.14)"
  scene-signin-glow: "rgba(60, 110, 160, 0.25)"
  scene-preview-indigo: "#4f5bd5"
  # Desk mock-up tints and glows (.desk-shell)
  tint-blue: "#5b8ec8"
  tint-purple: "#9b6fc4"
  tint-rose: "#c46b84"
  desk-orb-blue: "rgba(90, 110, 220, 0.22)"
  desk-orb-purple: "rgba(155, 111, 196, 0.22)"
  # Shadow and overlay blacks (opacity steps in use)
  black: "#000000"
  black-15: "rgba(0, 0, 0, 0.15)"
  black-22: "rgba(0, 0, 0, 0.22)"
  black-35: "rgba(0, 0, 0, 0.35)"
  black-40: "rgba(0, 0, 0, 0.4)"
  black-45: "rgba(0, 0, 0, 0.45)"
  black-50: "rgba(0, 0, 0, 0.5)"
  black-55: "rgba(0, 0, 0, 0.55)"
  black-60: "rgba(0, 0, 0, 0.6)"
  black-70: "rgba(0, 0, 0, 0.7)"
  black-80: "rgba(0, 0, 0, 0.8)"
  # Legal pages fallback and the sign-in popup page
  legal-muted-fallback: "#8b8e89"
  popup-text: "#a1a1aa"
  # Emails (src/emails/layout.tsx; light card on #f2f2ee)
  email-body-text: "#4a4d48"
  email-divider: "#e3e3dd"
  email-tag-bg: "#e6efe1"
  email-tag-ink: "#2f6b1d"
  # Logo and brand assets
  logo-amber-on-dark: "#d9a24b"
  logo-amber-on-light: "#b87510"
  logo-cream: "#eeeee8"
  logo-ink: "#141614"
  logo-bg-dark: "#0a0b0a"
  logo-bg-light: "#f2f2ee"

typography:
  display-hero:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 72px
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -0.025em
  display-hero-mobile:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -0.025em
  heading-page:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.025em
  heading-section:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.025em
  heading-section-mobile:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.025em
  heading-card-lg:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.025em
  heading-card:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.025em
  heading-card-sm:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.025em
  lead:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: 0
  body:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-card:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: 0
  body-sm:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  eyebrow:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0
  nav:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0
  caption:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  button:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0
  label:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.06em
  badge-mono:
    fontFamily: "IBM Plex Mono", ui-monospace, Menlo, monospace
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.06em
  app-hero:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
  app-h1:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 26px
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: -0.02em
  app-h2:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0
  app-body:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  app-small:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 12.5px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  app-micro:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.06em

  scene-stat:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0
  scene-stat-mono:
    fontFamily: "IBM Plex Mono", ui-monospace, Menlo, monospace
    fontSize: 19px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0
  scene-figure:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0
  app-figure:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 1.35rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0
  app-tracker-title:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 1.05rem
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0
  hiw-title:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 1.75rem
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
  hiw-display:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 2.5rem
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.025em
  email-body:
    fontFamily: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  email-wordmark:
    fontFamily: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: 0
  email-outlook-button:
    fontFamily: Arial, sans-serif
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0

rounded:
  xs: 10px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 44px
  card: 28px
  hero-media: 32px
  hero-media-lg: 40px
  pill: 9999px
  app-sm: 10px
  app-md: 14px
  app-lg: 20px
  app-xl: 26px
  # Smaller corners in use (chips, tags, mock-up pieces, emails)
  r-2: 2px
  r-3: 3px
  r-4: 4px
  r-6: 6px
  r-8: 8px
  r-9: 9px
  r-11: 11px
  r-12: 12px
  r-13: 13px
  r-18: 18px
  r-22: 22px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 80px
  section-lg: 112px
  app-s1: 4px
  app-s2: 8px
  app-s3: 12px
  app-s4: 16px
  app-s5: 24px
  app-s6: 32px
  app-s7: 48px
  app-stack: 18px

shadows:
  soft: "0 20px 50px -28px rgb(0 0 0 / 0.65)"
  app-panel: "0 22px 50px rgba(0, 0, 0, 0.5), 0 4px 14px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.14)"

components:
  button-primary:
    backgroundColor: "{colors.fg}"
    textColor: "{colors.accent-fg}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 0 20px
  button-primary-hover:
    backgroundColor: "{colors.fg}"
    textColor: "{colors.accent-fg}"
    opacity: 0.9
  button-amber:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 0 20px
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.fg}"
    borderColor: "{colors.line-strong}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 0 20px
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
  button-danger:
    backgroundColor: "rgba(201, 137, 122, 0.15)"
    textColor: "{colors.bad}"
    borderColor: "rgba(201, 137, 122, 0.3)"
    rounded: "{rounded.pill}"
  button-sm:
    height: 36px
    padding: 0 12px
    typography: "{typography.nav}"
  button-lg:
    height: 48px
    padding: 0 24px
  button-icon:
    height: 44px
    width: 44px
    rounded: "{rounded.pill}"
  text-input:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 0 16px
  form-field:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 16px
  textarea:
    backgroundColor: "{colors.elevated}"
    borderColor: "{colors.line}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
  newsletter-input:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 0 16px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.card}"
    padding: 28px
  card-translucent:
    backgroundColor: "rgba(20, 22, 20, 0.8)"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.card}"
    padding: 24px
  pricing-card:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.card}"
    padding: 32px
  pricing-card-trial:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.card}"
    padding: 32px
  hero-media:
    borderColor: "{colors.line}"
    rounded: "{rounded.hero-media}"
  comparison-table:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.fg}"
    borderColor: "{colors.line}"
    rounded: "{rounded.card}"
  comparison-header-forecourt:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.bg}"
  top-nav:
    backgroundColor: "rgba(10, 11, 10, 0.42)"
    textColor: "{colors.fg}"
    rounded: "{rounded.pill}"
    height: 64px
  nav-link-active:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.fg}"
    rounded: "{rounded.pill}"
  footer-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    borderColor: "{colors.line}"
    rounded: "{rounded.lg}"
    padding: 32px
  badge:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.muted}"
    typography: "{typography.badge-mono}"
    rounded: "{rounded.pill}"
    padding: 2px 8px
  step-number:
    backgroundColor: "{colors.fg}"
    textColor: "{colors.accent-fg}"
    rounded: "{rounded.pill}"
    height: 40px
    width: 40px
  whatsapp-button:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    height: 52px
  app-section-card:
    backgroundColor: "rgba(255, 255, 255, 0.075)"
    textColor: "{colors.app-text}"
    borderColor: "rgba(255, 255, 255, 0.14)"
    rounded: "{rounded.app-xl}"
  app-row:
    backgroundColor: "rgba(255, 255, 255, 0.05)"
    textColor: "{colors.app-text}"
    borderColor: "rgba(255, 255, 255, 0.09)"
    rounded: "{rounded.app-md}"
    padding: 10px 14px
  app-chip-neutral:
    backgroundColor: "rgba(255, 255, 255, 0.1)"
    textColor: "{colors.app-text-dim}"
    rounded: "{rounded.pill}"
    height: 24px
    padding: 0 10px
  app-chip-action:
    backgroundColor: "{colors.app-amber}"
    textColor: "{colors.app-amber-ink}"
    rounded: "{rounded.pill}"
  app-chip-live:
    backgroundColor: "rgba(92, 194, 124, 0.15)"
    textColor: "{colors.app-live}"
    rounded: "{rounded.pill}"
  app-pill-selected:
    backgroundColor: "#ffffff"
    textColor: "{colors.app-bg}"
    rounded: "{rounded.pill}"
    height: 44px
  app-field:
    backgroundColor: "rgba(0, 0, 0, 0.22)"
    textColor: "{colors.app-text}"
    borderColor: "rgba(255, 255, 255, 0.09)"
    rounded: "{rounded.app-sm}"
    height: 44px
    padding: 0 12px
  app-menu:
    backgroundColor: "{colors.app-solid}"
    textColor: "{colors.app-text-dim}"
    rounded: "{rounded.app-md}"
    padding: 6px
  app-confirm-sheet:
    backgroundColor: "{colors.app-solid}"
    textColor: "{colors.app-text}"
    rounded: "{rounded.app-lg}"
    padding: 22px 20px 20px
---

# Forecourt.me design system

This is the single design reference for Forecourt.me. Read it before building any Forecourt UI, page, email or asset. It records the look Forecourt has **today**. It is not a rebrand and not a proposal for a new look.

**How to read the labels**

- **Observed**: taken from the live site https://www.forecourt.me or the site repo `mattgirvan/forecourt` (commit 90ac897, 3 Dec 2026), or from the approved logo files. Treat these as the current standard.
- **Recommendation**: fills a gap the site does not define. Follow it unless Matt or Gaffer says otherwise, and never let it override an observed value.

Sources checked: the live home and pricing pages and the live stylesheet `/assets/styles-Bzn1AmFy.css`; repo files `src/styles.css`, `src/components/ui/*`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/routes/index.tsx`, `src/routes/pricing.tsx`, `src/components/home-crm-comparison.tsx`, `src/components/mark.tsx`, `public/brand/*`; and the logo files in `/workspace/muse/logo-concepts-2026-12-03/final-gauge/` and `social-kit/`.

## Overview

Forecourt is a UK motor-trade floor product for franchise and group desks. It sits beside the dealer CRM, sold as a sales tracker for UK car dealers. The site's own line for it is "The screen on the sales desk."

The look is **dark, calm and rounded**. Marketing pages sit on near-black `{colors.bg}` (#0a0b0a) with warm cream text `{colors.fg}` (#eeeee8). Cards are a touch lighter (`{colors.surface}` #141614) with a 1px hairline border and big rounded corners (28px). Buttons, inputs and the top nav are pills. Amber `{colors.amber}` (#d9a24b) is used sparingly: the main call to action on a page, the "+ Forecourt" column header in the CRM comparison, the current step in the "After you pay" strip, and the logo.

There are three surfaces, and each has its own set of tokens (all observed):

1. **Marketing site** (home, how it works, pricing, contact, the "for" pages, legal pages): the warm near-black palette in the `@theme` block.
2. **Signed-in app** (Office and account, after the redesign): a cooler blue-black shell (`{colors.app-bg}` #0a0e13) with soft colour glows, frosted section cards, and a slightly lighter amber (`{colors.app-amber}` #e3a94f).
3. **Desk and showcase mock-ups** embedded in marketing pages (the scrolling product scenes on the home page): the `.desk-shell` tokens, a blue-black frame (`{colors.desk-shell-bg}` #0b0f14) with amber #d9a24b and emerald #4ba82e.

The site is **dark only**. There is no light theme and no `prefers-color-scheme` switch. Light backgrounds (#f2f2ee) appear only in the light logo variants and as the outer background of emails.

**Key characteristics**

- Near-black canvas, cream type, hairline borders. Depth comes from surface steps and borders more than from shadows.
- Pill shapes for anything you press or type into on marketing pages. Large rounded rectangles (28px) for cards.
- Amber is scarce and meaningful. It marks the action to take or the Forecourt side of a comparison.
- Inter for everything, semibold (600) headings with tight tracking, relaxed line height on body copy.
- Product scenes and real-feeling dealership photography carry the story. No stock-photo clichés.
- Motion is soft and eased, and every animated piece has a reduced-motion fallback.

## Colors

### Marketing site (observed)

| Token | Hex | Role |
|---|---|---|
| `{colors.bg}` | #0a0b0a | Page background, theme colour, manifest background |
| `{colors.bg-2}` | #101210 | Alternate band, e.g. the CRM comparison section |
| `{colors.surface}` | #141614 | Cards, footer panels, form cards, comparison table |
| `{colors.elevated}` | #1b1d1b | Inputs, table header row, active nav link, ghost button hover |
| `{colors.fg}` | #eeeee8 | Headings, body emphasis, primary button fill |
| `{colors.muted}` | #969891 | Secondary copy, eyebrows, card body text |
| `{colors.subtle}` | #858780 | Captions, placeholders, fine print |
| `{colors.line}` | cream 12% (about #252625 on bg) | 1px card and divider borders |
| `{colors.line-strong}` | cream 22% (about #3c3d3b on bg) | Secondary button border, input focus border |
| `{colors.accent}` | #c8ccd4 | Cool grey accent, e.g. the "What your CRM misses" eyebrow; focus ring tint (`ring-accent/50`) |
| `{colors.accent-fg}` | #0a0b0a | Text on the cream primary button |
| `{colors.amber}` | #d9a24b | Amber call to action (`.cta-amber`), "+ Forecourt" table header, current step dot |
| `{colors.amber-ink}` | #20160a | Text on `.cta-amber` buttons |
| `{colors.amber-hover}` | #dead61 | Amber mixed 88% with white (derived, `--color-amber-hover`) |
| `{colors.amber-soft}` | #eacc9c | Amber mixed 55% with white, for amber text on dark chips and labels (derived, `--color-amber-soft`) |
| `{colors.amber-wash}` and `{colors.amber-line}` | amber at 14% and 38% | Soft amber fill and border for tiles and chips (derived, `--color-amber-wash`, `--color-amber-line`) |
| `{colors.ok}` | #8fbf9a | Yes marks in the comparison, done steps, ok badges |
| `{colors.warn}` | #d9a24b | Warning badges (the marketing amber) |
| `{colors.bad}` | #c9897a | No marks, form errors, danger buttons |
| `{colors.step-upcoming}` | #6a6c66 | Upcoming step ring in "After you pay" |
| `{colors.whatsapp}` | #25d366 | WhatsApp chat button only (third-party brand colour) |

Notes:

- Selection highlight is cream at 22%.
- The hairline colours are `color-mix(in oklab, #eeeee8 12%, transparent)` and `22%`. The hex values above are the approximate result over #0a0b0a.
- Amber buttons use a 1px `rgba(255, 255, 255, 0.35)` border and drop to 92% opacity on hover.

### Signed-in app: Office and account (observed)

| Token | Value | Role |
|---|---|---|
| `{colors.app-bg}` / `{colors.app-bg-2}` | #0a0e13 / #121a24 | App background gradient |
| app glows | blue rgba(64, 120, 220, 0.3), teal rgba(40, 170, 160, 0.2), amber rgba(227, 169, 79, 0.1) | Fixed background glows behind the app |
| app panel | white 7.5%, border white 14% | Frosted section cards |
| app row | white 5%, border white 9% | Row tiles inside sections |
| `{colors.app-solid}` / `{colors.app-solid-2}` | #151c26 / #1b2430 | Solid menus, sheets, docks, sign-in card (never see-through) |
| `{colors.app-text}` | #ffffff | Primary app text |
| `{colors.app-text-dim}` | #c3cbd3 | Secondary app text, nav items |
| `{colors.app-text-faint}` | #8a97a3 | Hints, sub lines, eyebrows |
| `{colors.app-amber}` | #e3a94f | Action chips, action counts, action rows and stats, amber app buttons |
| `{colors.app-amber-ink}` | #22170a | Text on app amber |
| `{colors.app-live}` | #5cc27c (tint 15%) | Live, paid and done |
| `{colors.app-danger}` | #e2735f | Destructive menu items |
| `{colors.app-focus}` | #4f86e8 | Keyboard focus outline in the app; also the default section rail |
| rail colours | #4f86e8 blue, #2fb3a6 teal, #8c7be6 violet, #6b7a8c slate | 4px colour rail in section headers |

### Desk and showcase mock-ups (observed)

The `.desk-shell` frame uses background #0b0f14, text #ffffff, dim #c3cbd1, faint #8d9ba4, accent `{colors.amber}` #d9a24b (`--shell-accent` now points at `--color-amber`) with ink #20160a, and emerald `{colors.desk-emerald}` #4ba82e for done and arrived states. Older desk tokens (pine #0f2f24, paper #f6f5f1 and similar) are still declared but are legacy. The old brass tokens are gone: scenes use the marketing amber. Do not build new UI from them.

### Logo colours (observed, approved)

| Token | Hex | Role |
|---|---|---|
| `{colors.logo-amber-on-dark}` | #d9a24b | Three dial segments on dark |
| `{colors.logo-amber-on-light}` | #b87510 | Deep amber for the light versions |
| `{colors.logo-cream}` | #eeeee8 | Fourth segment, F and wordmark on dark |
| `{colors.logo-ink}` | #141614 | Fourth segment, F and wordmark on light; dark tile |
| `{colors.logo-bg-dark}` | #0a0b0a | Dark background |
| `{colors.logo-bg-light}` | #f2f2ee | Light background and light tile |

### Other colours in the code (observed)

These are real values in the stylesheet, scenes and emails. They sit in the front matter so the design check knows about them. None of them is a new brand colour.

- **Scene tones** (`scene-*`): greens, blues and slates used inside the home page product scenes and the desk mock-up, for chips, counts, the quote dialog and the sign-in glow. They stay inside the scenes.
- **Tints** (`tint-blue`, `tint-purple`, `tint-rose`): the desk mock-up colour tags, always mixed at about 32% over the dark frame. `desk-orb-*` are the soft glows behind it.
- **Shadow and overlay blacks** (`black-*`): the opacity steps used for drop shadows, dimmed backdrops behind sheets and dialogs, and field wells. Pick the nearest existing step instead of adding a new one.
- **Email neutrals** (`email-*`): body text #4a4d48, divider #e3e3dd, and the green plan tag (#e6efe1 fill, #2f6b1d text) on the light email card.
- **Pay band colours** (home sales tracker scene): each pay row shows its band colour as a small dot beside the title, plus the bar, marker and chips. It is no longer a left edge stripe.

### Amber: one marketing amber, one app amber (decided 13 Dec 2026)

The **single marketing amber is #d9a24b** (`--color-amber`). It is used on the logo, marketing pages, CTAs, emails, the social and share images, and the home page scenes and desk mock-ups. Lighter text and soft fills are derived from it (`--color-amber-soft`, `--color-amber-wash`, `--color-amber-line`, `--color-amber-hover`); never type a new amber hex. The signed-in app keeps its own #e3a94f (`--fc-amber`) and is not part of this decision. Amber is never used as small text on a light background: it is 2.0 to 1 on #f2f2ee, so use deep amber #b87510 (logo and large display only) or put dark ink on an amber fill.

## Typography

### Font families (observed)

- **Inter**, weights 400, 500, 600 and 700, loaded from Google Fonts with `display=swap`. Used for all UI and marketing text (`--font-desk` and `--font-display` are both Inter). Fallback `system-ui, sans-serif`.
- **IBM Plex Mono**, weights 400 and 500. Used only for small uppercase labels and badges (`font-mono`, 10 to 11px, tracking 0.06em).
- **Inter Tight Bold** is the wordmark face, but it is converted to outlines inside the logo SVGs. Never set live text in Inter Tight.
- Emails use the system stack (`-apple-system, Segoe UI, Roboto, Helvetica, Arial`).

### Marketing scale (observed)

| Token | Size | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `{typography.display-hero}` | 72px (sm and up) | 600 | 1.02 | tight (-0.025em) | Home hero h1 |
| `{typography.display-hero-mobile}` | 44px | 600 | 1.02 | tight | Home hero h1 on phones |
| `{typography.heading-page}` | 48px | 600 | default | tight | Inner page h1 (pricing, how, contact, "for" pages) |
| `{typography.heading-section}` | 48px (sm and up) | 600 | default | tight | Section h2 |
| `{typography.heading-section-mobile}` | 36px | 600 | default | tight | Section h2 on phones |
| `{typography.heading-card-lg}` | 30px | 600 | default | tight | Big card titles ("What you're looking at" cards) |
| `{typography.heading-card}` | 24px | 600 | default | tight | Step titles, newsletter card title, pricing plan name |
| `{typography.heading-card-sm}` | 20px | 600 | default | tight | Feature card titles |
| `{typography.lead}` | 18px (16px on phones) | 400 | relaxed (1.625) | 0 | Hero and page lead paragraphs |
| `{typography.body}` | 16px | 400 | 1.5 | 0 | Default body |
| `{typography.body-card}` | 15px | 400 | relaxed (1.625) | 0 | Card copy, section intros |
| `{typography.body-sm}` | 14px | 400 | 1.5 | 0 | Pricing lists, small copy |
| `{typography.eyebrow}` | 13px | 500 | default | 0, sometimes wide | Eyebrow above headings |
| `{typography.nav}` | 13px | 400 | 1.2 | 0 | Nav links, footer links |
| `{typography.caption}` | 11px | 400 | relaxed | 0 | Legal fine print |
| `{typography.button}` | 14px | 500 (600 on amber CTAs) | 1.2 | 0 | Button labels |
| `{typography.label}` | 11px | 500 | default | 0.06em, uppercase | Form labels |
| `{typography.badge-mono}` | 10px | 500 | default | 0.06em, uppercase, mono | Badges |

"default" line height means the Tailwind default for that size (about 1.1 for 36 to 48px, 1.2 for 30px, 1.33 for 24px).

### App scale (observed)

| Token | Size | Use |
|---|---|---|
| `{typography.app-hero}` | 34px | App hero number or title |
| `{typography.app-h1}` | 26px | App page title |
| `{typography.app-h2}` | 18px | App section heading |
| `{typography.app-body}` | 14px | App body (base size of `.fc-app`) |
| `{typography.app-small}` | 12.5px | Row sub lines, hints |
| `{typography.app-micro}` | 11px | Section eyebrows, uppercase, tracking 0.06em |

Other app sizes in use: stat numbers 30px bold, ticket title 22px weight 650, big price 2.25rem weight 650, section card title 15px weight 600.

### Other sizes and fonts in the code (observed)

- 17px, 19px and 22px appear in the home scenes for stats and figures (`scene-stat`, `scene-stat-mono`, `scene-figure`). 1.35rem and 1.05rem appear on account figures and the migration tracker. 1.75rem and 2.5rem appear in the how it works cards.
- Emails use the system stack and, for the Outlook-only button, Arial. They do not load web fonts.
- Pay band chip thresholds in the sales tracker scene are 11px, the same as the rate line above them. Nothing in the product is set below 11px except two tiny tags: the month end tag (9px) and one menu item. These are known gaps.
- Small uppercase labels use 0.06em tracking, not wider.

### Principles

- Headings are semibold, never heavier, and always `tracking-tight`.
- Headings use balanced wrapping (`text-wrap: balance`), paragraphs use pretty wrapping.
- Numbers in tables, stats and counts use tabular figures.
- Body copy in cards is muted (`{colors.muted}`), headings are cream.

## Layout

### Spacing (observed)

- **Base unit**: 4px (Tailwind default scale).
- **App tokens**: `{spacing.app-s1}` 4px, `{spacing.app-s2}` 8px, `{spacing.app-s3}` 12px, `{spacing.app-s4}` 16px, `{spacing.app-s5}` 24px, `{spacing.app-s6}` 32px, `{spacing.app-s7}` 48px.
- **Marketing**: no named spacing tokens. Observed rhythm: page gutters 16px (24px from sm); sections `py-20` (80px) rising to `sm:py-28` (112px); hero `pt-16` (64px) rising to `sm:pt-24` (96px); card padding 24 to 32px; gaps between cards 12 to 16px; gaps between buttons 12px.
- **Recommendation**: use the app's 4, 8, 12, 16, 24, 32, 48 scale for any new marketing spacing too, so both surfaces share one scale.

### Grid and container (observed)

- Marketing content max width is `max-w-5xl` (1024px). Text blocks narrow to `max-w-xl`, `max-w-2xl` or `max-w-3xl` and are usually centred.
- Card grids: 2 columns from `sm` (640px) for feature cards; 3 columns from `lg` (1024px) for pricing and the three steps.
- App shell: 232px sticky side rail plus content on desktop; single column with a top bar and floating bottom bar at 720px and below.
- App grids: overview 2 columns of stats on phones, 4 from 768px; overview and dealer pages split about 1.25 to 1.55 against 1 from 1024px; tickets list beside detail from 1024px.

### Whitespace

Marketing pages are centred and roomy, with large vertical gaps between sections. The dark canvas does the separating, helped by card borders. App screens are denser: section cards stack 18px apart, rows 8px apart.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat `{colors.bg}`, no border | Page background, text |
| 1 | `{colors.surface}` with 1px `{colors.line}` | Cards, footer panels, form cards |
| 2 | `{colors.elevated}` | Inputs, table header, active nav pill |
| Shadow | `{shadows.soft}`: `0 20px 50px -28px rgb(0 0 0 / 0.65)` | Hero image frame, comparison table |
| Frosted | Nav pill: bg 42% of `{colors.bg}`, 1px cream 16% border, blur 28px saturate 1.8, inner top highlight | Top nav on screens 1024px and up |

- On phones and tablets (under 1024px) the nav and its veil are solid `{colors.bg}` so page text never shows through.
- App panels use `--fc-panel-shadow`: `0 22px 50px rgba(0,0,0,0.5), 0 4px 14px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.14)`, with blur 22px.
- Menus, sheets and docks in the app are solid (`{colors.app-solid}`), never see-through.
- Dim layers behind sheets: black 55%; confirm sheets rgba(5, 8, 12, 0.66).

## Shapes

### Radius (observed)

Smaller corners also appear on chips, tags and mock-up pieces: 2, 3, 4, 6, 8, 9, 11, 12, 13, 18 and 22px (`rounded.r-*`). Emails use 8px on the button, 10px on tiles, 12px on the card and 999px on tags.


| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | 10px | Theme token; small items |
| `{rounded.sm}` | 16px | Theme token; contact form fields and text area (`rounded-2xl`) |
| `{rounded.md}` | 24px | Theme token; showcase scene panels |
| `{rounded.lg}` | 32px | Theme token; footer panels and newsletter panel (`rounded-[2rem]`) |
| `{rounded.xl}` | 44px | Theme token |
| `{rounded.card}` | 28px | Marketing cards (`rounded-[1.75rem]`): feature, pricing, contact, newsletter cards, comparison table |
| `{rounded.hero-media}` / `{rounded.hero-media-lg}` | 32px / 40px | Hero image frame (40px from sm) and photo band |
| `{rounded.pill}` | 9999px | All buttons, marketing inputs, nav pills, badges, chips, step circles |
| `{rounded.app-sm}` to `{rounded.app-xl}` | 10, 14, 20, 26px | App fields (10), rows and menus (14), stats, banners and sheets (20), section cards (26) |

Rule of thumb: on marketing pages, pressable things are pills and containers are 28 to 32px rounded rectangles. In the app, corners are tighter (10 to 26px) except pills and chips.

## Components

### Buttons (observed, `src/components/ui/button.tsx`)

Base: inline flex, pill, `text-sm` (14px) weight 500, gap 8px, transition of opacity and transform 150ms with ease `cubic-bezier(0.2, 0.8, 0.2, 1)`, press scales to 0.96, disabled opacity 40% with no pointer events, focus-visible ring 2px accent at 50%.

| Variant | Look | Use |
|---|---|---|
| `default` (`{components.button-primary}`) | Cream fill `{colors.fg}`, text `{colors.accent-fg}`, hover 90% opacity | Standard primary action ("Get started", pricing buttons) |
| amber (`{components.button-amber}` or `.cta-amber`) | Amber #d9a24b fill, ink #20160a text, white 35% border, hover 92% | The main call to action on a page (contact submit, newsletter sign up, "See packages", "How it works", "Talk to us") |
| `action` | App amber `--fc-amber` #e3a94f, ink #22170a, weight 600, soft light while pressed | App action buttons |
| `secondary` | Transparent, 1px `{colors.line-strong}` border, cream text, hover `{colors.elevated}` | Second choice (hero "How it works") |
| `ghost` | Muted text, hover cream text on `{colors.elevated}` | Low emphasis |
| `danger` | `{colors.bad}` at 15% fill, bad text, bad 30% border | Destructive actions |

Sizes: default 44px tall with 20px side padding; `sm` 36px with 12px padding and 13px text (header "Get started"); `lg` 48px with 24px padding; `icon` 44px square.

### Inputs and forms (observed)

- **Text input** (`ui/input.tsx`): 44px tall, pill, 1px `{colors.line}` border, `{colors.elevated}` fill, 16px side padding, 16px text on phones and 14px from sm, placeholder `{colors.subtle}`. Focus: border `{colors.line-strong}` and 2px ring accent at 30%.
- **Contact form fields**: same colours, but `rounded-2xl` (16px), 44px tall. The message box is a 16px rounded text area with 12px vertical padding. Fields sit in a card (`{colors.surface}`, 28px radius, padding 28 to 36px) in a 2 column grid from sm. Labels are visible above fields, with an optional hint in `{colors.subtle}` 11px. Errors show in `{colors.bad}`.
- **Newsletter form**: pill email input on `{colors.bg}` with a pill amber "Sign up" button, a required consent checkbox (20px) with 13px muted label, and a polite live status note.
- **Labels** (`ui/label.tsx`): 11px, weight 500, uppercase, tracking 0.06em, `{colors.muted}`.
- **App fields** (`.fc-field`): 44px tall, 10px radius, black 22% fill, 1px row border, 14px text, label 12.5px dim.
- Inputs on phones are at least 16px where iOS would otherwise zoom; pinch zoom stays on.

### Cards (observed)

- **Marketing card**: `{colors.surface}`, 1px `{colors.line}`, 28px radius, padding 24 to 32px. Some cards use `bg-surface/80` or `/90` with backdrop blur.
- **Pricing card**: 28px radius, padding 32px, 1px `{colors.line}`. The trial plan sits on `{colors.surface}`, the others on `{colors.bg}`. Plan tag 13px muted, plan name 24px, price 48px semibold, feature lines 14px muted separated by hairlines.
- **Step card**: numbered circle 40px, cream fill, dark number, then title and copy, then a text link with an arrow.
- **App section card**: frosted panel, 26px radius, header strip at least 60px tall with a 4px colour rail, optional uppercase eyebrow, 15px title, count chip and right-hand actions; body padding 18px 20px (14px on phones). Sections stack 18px apart.
- **App row tile**: at least 56px tall, 14px radius, row fill and border, title 600 weight, sub line 12.5px faint. `tone="action"` adds an amber edge and a left amber wash. Rows stack 8px apart.
- **App stat tile**: 20px radius, panel fill, number 30px bold tabular, label 12.5px faint. `is-action` gives an amber border and amber number.

### Navigation (observed)

- **Top nav**: sticky, a floating pill 64px tall, max width 1024px, frosted on desktop and solid on smaller screens, over a fading veil. Left: the horizontal lockup (211 x 48px). Centre (md and up): Product, How it works, Pricing, Contact, Get updates. Right: Sign in (muted, hidden on phones) and a small cream "Get started" button.
- **Nav link**: pill, at least 44px tall, 13px muted text, hover cream. Active page: `{colors.elevated}` fill, cream text.
- **Mobile nav row**: a second frosted pill row under the header with the four page links as tabs, 44px tall, sized to their labels, never scrolling sideways.
- **Footer**: two rounded panels (32px radius, `{colors.surface}`, hairline) on the page background. First the newsletter panel, then the footer panel with the lockup, "The screen on the sales desk.", "Built in Scotland for UK motor trade desks.", legal lines, and links. Bottom padding leaves room for the WhatsApp button.
- **App navigation**: left rail on desktop with 44px items, 12px radius, active item white 10% with an inner highlight; count chips on the right, amber when action is needed. On phones: solid top bar and a floating bottom bar (64px tall, 22px radius, 10px from the edges, safe-area aware).

### Tables (observed)

- **CRM comparison table** (home): inside a 28px rounded card with hairline and soft shadow, scrollable vertically up to 70vh, sticky header. Header cells 12 to 13px muted on `{colors.elevated}`; the "+ Forecourt" header is amber #d9a24b with #0a0b0a text. Alternate rows `{colors.bg-2}` at 60%. Yes and no marks are 24 to 28px circles: ok at 25% with ok text, bad at 25% with bad text, each with an aria-label.
- **App tables**: tickets show as cards on phones and a table from 768px. The roles grid has 44px rows, 11px uppercase headers, and sticky first column on phones. Desk overview table: 12.5px body, 10px uppercase headers with 0.06em tracking.
- **Recommendation**: new marketing tables follow the comparison table (hairline rows, muted header, tabular numbers, card frame).

### Badges and chips (observed)

- **Badge** (`ui/badge.tsx`): pill, mono 10px uppercase, tracking 0.06em, padding 2px 8px. Tones: neutral (`{colors.elevated}` fill, muted text), ok, warn, bad (each colour at 15% fill with the colour as text).
- **Chip** (`ui/chip.tsx`, app): one status chip, 24px tall pill, 12px weight 600, tabular numbers. Neutral: white 10% fill, dim text. Action: amber fill, amber ink, only where someone must act now. Live: green tint with a 6px green dot, for Live, Paid and done. Progress: grey with a small ring dot, for work under way. A chip with no text renders nothing.
- **Pill row** (app): one line of pill filters or tabs, never wrapping, scrolls sideways with edge fades, 44px tall pills, selected pill white with dark text (a white pill slides between options), arrow keys move the selection.

### Switches, menus, sheets and feedback (app, observed)

- **Switch**: whole row is the target (56px), dashed row border, 36 x 22px track, green `{colors.app-live}` when on, white thumb slides with transform.
- **Overflow menu** ("..."): 44px trigger, solid menu `{colors.app-solid}`, 14px radius, items at least 44px, destructive items in `{colors.app-danger}`.
- **Confirm sheet**: replaces the browser confirm box. Centred solid card up to 440px wide, 20px radius, on desktop; bottom sheet with a grip on phones.
- **Plan change result**: always shown after a confirm; green only when done.
- **Loading**: shaped skeleton cards with a slow shimmer, not a line of "Loading" text.
- **Toasts**: Sonner is installed. **Recommendation**: keep toasts on solid `{colors.app-solid}` with the app radius and text colours.

### Floating WhatsApp button (observed)

Marketing pages only. Fixed bottom right, 52px circle on phones, pill with "Chat" label from 768px, WhatsApp green #25d366 with #0a0b0a icon, focus outline 2px cream.

## Motion

Observed:

- **Easing**: the house ease is `cubic-bezier(0.22, 1, 0.36, 1)` (`--fc-ease`). Press uses a calm ease-out, `cubic-bezier(0.2, 0.8, 0.2, 1)`, with no overshoot.
- **Hero entrance** (`.rise`): fade and rise 18px, 700ms, staggered 90ms apart.
- **Scroll reveal** (`.reveal`): from opacity 0, 32px down, scale 0.985 and blur 10px, to rest over 800ms, triggered at 12% visible. Cards in a grid stagger by 70 to 90ms.
- **Hero image** (`.hero-still`): slow settle from scale 1.08 over 18s.
- **Buttons and links**: press scale 0.96 (nav links 0.97), 150ms.
- **App**: page change fades and rises 12px over 360ms; cards stagger in 45ms apart, once per session; press scales to 0.96 over 150ms; sheets slide up 320ms on phones and pop in 220ms on desktop; menus pop in 200ms; the pill selector slides 320ms; steps fill left to right 80ms apart; the live dot pulses once; count-up numbers run 700ms once.
- **Home scroll scenes**: tall scroll tracks (150 to 180vh) with a sticky stage; the animation follows scroll position.
- **Reduced motion**: every animated piece has a `prefers-reduced-motion: reduce` fallback. Reveals show at rest, app motion becomes a 200ms fade, presses do not scale, shimmers and pulses stop.
- Motion uses transform and opacity (plus blur on marketing reveals) so layout does not jump.

## Imagery & Iconography

### Imagery (observed)

- **Hero photo** (`/images/desk.jpg`, 3:2): a tablet on a dark wooden sales desk showing the Forecourt desk, with car keys and a deal file, showroom behind. Served as AVIF, WebP and JPG at 768, 1280 and 1728px.
- **Photo band** (`/images/forecourt.jpg`): two cars on a wet forecourt at dusk outside a lit showroom, with a fade to `{colors.bg}` at the bottom and the line "Built for the person standing next to the car."
- **Yard photo** (`/images/yard.jpg`): wet used-car yard at dusk, square.
- Style: low light, dusk or evening, dark and muted, real dealership settings, no posed smiles, no bright stock look. Photos sit in 32px rounded frames with a hairline border.
- **Product scenes**: the home page shows live-feeling product mock-ups (team, stock, transit, quotes, customer view, nudges, to-do, overview, sales tracker, groups) built in code with sample data. Sample dealer names are fictional (Northbridge Motors, Kelso Autos, Harbourline Group).
- **Social**: dark palette with amber accents, no stock-photo clichés.

**Recommendation**: new photography or generated images stay dark, dusk-lit and dealership-real, with no visible car brand badges or number plates of real cars, and no customer or staff faces presented as real people.

### Iconography (observed)

- Icons come from **lucide-react**, usually 14 to 20px, stroke style, inheriting text colour. Common ones: ArrowRight on text links and CTAs, Check, ChevronDown, MoreHorizontal.
- The WhatsApp button uses the official WhatsApp glyph.
- Tick and cross marks in the comparison table are text characters in coloured circles.

## Logo

### Status (checked 13 Dec 2026)

The approved **Gauge** logo is **live** on www.forecourt.me. The live `/favicon.svg`, `/favicon.ico`, `/brand/mark-dark.svg`, `/brand/lockup-dark.svg` and `/social-share-1200x630.png` match the repo, and the favicon and share image are byte-identical to the approved files in `/workspace/muse/logo-concepts-2026-12-03/final-gauge/`. The site copies of the mark and lockup are the approved art with the dark background rectangle removed, so they sit on any dark surface. `/favicon-32.png`, `/apple-touch-icon.png` and `/icon-512.png` match the approved PNGs. Emails use `/mark.png` (the Gauge on its dark tile).

### The mark

A four segment dial: three amber segments, one cream segment (ink on light) still to go, and a bold F in the middle. The horizontal lockup is the mark plus "Forecourt.me", with ".me" in amber (deep amber on light). The wordmark is Inter Tight Bold, outlined.

### Files

- Site: `/brand/mark-dark.svg` (main mark), `/brand/lockup-dark.svg` (lockup), `/favicon.svg`, `/favicon.ico`, `/favicon-32.png`, `/apple-touch-icon.png`, `/icon-192.png`, `/icon-512.png`, `/social-share-1200x630.png` (link preview).
- Approved masters, including light versions: `/workspace/muse/logo-concepts-2026-12-03/final-gauge/` (`mark-light-bg.svg`, `lockup-light.svg`, `icon-app.svg`, `icon-app-light.svg`).
- Social kit (profile pictures, banners, highlight covers): `/workspace/muse/logo-concepts-2026-12-03/social-kit/`.

### Usage rules (from the approved logo README)

- Main mark: 48px and up. The header mark component renders at 48px.
- Below 48px, and for favicons and 32px icons, use the heavier small-size variant (segment width 150 instead of 124, wider gaps, bigger F).
- At 16px the top amber segments merge into one arch, but the F and cream segment stay clear. Use 32px or bigger where you can.
- Do not shrink the lockup below about 200px wide, or ".me" gets too small.
- On dark: amber #d9a24b and cream #eeeee8. On light: deep amber #b87510 and ink #141614.
- The share image is the mark above the wordmark, centred, on #0a0b0a, with no tagline.
- Do not redraw, recolour, stretch, rotate or add effects to the mark. Do not put car brand badges or dealer branding next to it.
- **Recommendation**: keep clear space around the mark of at least a quarter of its height.

## Voice and Tone

The site talks like someone who has worked a UK showroom floor: plain, short, a bit dry, and specific about the job. Examples from the live site: "The screen on the sales desk.", "Fewer laps of the car park.", "Nothing to chase. Put the kettle on.", "The host should not have to shout across the showroom."

### House rules (all copy)

- British English and UK dealership phrasing: car park, tyre, colour, petrol, boot, windscreen.
- Every line should sound like something a real UK sales exec would say out loud. If it is confusing on first read, rewrite it.
- No corporate waffle.
- The banned word that means a window pane must never appear in copy. Say "customer view" instead.
- Write "Forecourt.me" where the brand name is written as the domain. Never write "#Forecourt". In running copy the site uses "Forecourt".
- Do not invent features. Only describe what the product does today; check with Gaffer if unsure.
- Humour punches up or is in on the joke with the trade. Never mock customers, named dealers, brands or real people.
- No swearing on LinkedIn.
- No em dashes or en dashes. Use commas, full stops, colons or brackets.
- Nothing about Škoda or John Clark, and no car brand badges, in Forecourt brand or social material.

### Taglines (observed use)

- "Beside your CRM, not instead of it." is the h1 of `/for/beside-crm` (without the full stop there) and a link under the home page CRM comparison. It is also the sign-off panel in newsletter emails and the tagline in the marketing video manifest.
- "Your CRM keeps the book. Forecourt keeps the floor moving." is the h2 of the home page CRM comparison and the lead on `/for/beside-crm`. It is also a sign-off panel in emails and a caption seed in the video manifest.
- "The screen on the sales desk." is the home hero h1 and the footer line.
- In social content the taglines go only on the one product post in a batch, if there is one.

### Product words used on the site

Desk, floor, stock, deals, locator, key locator, photo status, customer view, Office, Roles, to-do, daily digest, go live. Use these words as the site uses them.

## Accessibility

Observed:

- Tap targets are 44px or more for buttons, nav links, app pills, menu items, switches and section headers. Footer links are at least 24px tall.
- Focus: marketing buttons show a 2px accent ring at 50%; inputs show a stronger border and ring; app controls show a 2px `{colors.app-focus}` outline with 2px offset; the WhatsApp button shows a 2px cream outline.
- Comparison marks carry aria-labels ("CRM alone: yes"). Pill rows use tablist, radiogroup or group roles with arrow key support. Switches use `role="switch"`. Skeletons use `role="status"` and `aria-busy`. Newsletter status uses a polite live region.
- Decorative logo images use empty alt text; the lockup uses alt "Forecourt".
- Reduced motion is respected across the site and app.
- `<html lang="en">`.

Measured contrast (WCAG ratios, computed):

| Pair | Ratio |
|---|---|
| Cream #eeeee8 on bg #0a0b0a | 16.9 |
| Muted #969891 on bg / surface | 6.8 / 6.2 |
| Subtle #858780 on bg / surface | 5.4 / 5.0 |
| Amber ink #20160a on amber #d9a24b | 7.8 |
| Amber #d9a24b as text on bg #0a0b0a | 8.7 |
| Amber soft #eacc9c as text on bg #0a0b0a | 12.8 |
| Amber #d9a24b as text on light #f2f2ee or white | 2.0 / 2.3 (fails: do not use) |
| #0a0b0a on amber #d9a24b | 8.7 |
| App text faint #8a97a3 on app bg / solid | 6.5 / 5.7 |
| App amber ink #22170a on app amber #e3a94f | 8.4 |
| Deep amber #b87510 on light #f2f2ee | 3.4 (logo only) |

**Recommendations**:

- Keep body and small text at 4.5:1 or better. All current text pairs above pass.
- Use deep amber #b87510 on light only for the logo and large display text, not for small text or links.
- Do not remove focus outlines. Any new control needs a visible focus state.
- **Recommendation**: set `lang="en-GB"` if the site language tag is ever revisited, since the copy is British English. Not a change to make without approval.

## Do's and Don'ts

### Do

- Keep marketing pages on `{colors.bg}` #0a0b0a with cream text and hairline borders.
- Use amber sparingly: the main call to action, the Forecourt side of a comparison, the current step, action states in the app, and the logo.
- Make buttons, marketing inputs and nav pills fully rounded.
- Use 28px corners for marketing cards and the app radius scale (10 to 26px) in the app.
- Use Inter, semibold headings with tight tracking.
- Show the product through scenes and real-feeling dealership photography.
- Use the Gauge mark, with the small-size variant below 48px.
- Give every animation a reduced-motion fallback.
- Keep tap targets at 44px or more.
- Write in plain British motor-trade English and follow the voice rules.

### Don't

- Don't rebrand, add a light theme, or swap the palette.
- Don't use amber as a large background or flood a page with it.
- Don't add new accent colours beyond the observed set.
- Don't square off buttons or marketing inputs.
- Don't use the main mark below 48px, or the lockup under about 200px wide.
- Don't set the wordmark as live text or in another font.
- Don't use stock-photo clichés, car brand badges, or anything Škoda or John Clark in brand material.
- Don't make app menus, sheets or docks see-through.
- Don't use the banned window-pane word in customer-facing copy; say "customer view".
- Don't use em dashes or en dashes.
- Don't invent product features or change locked content (the 13-row CRM comparison is locked).

## Responsive Behavior

Observed breakpoints in the stylesheet: 640px (sm), 720px (app phone layout), 767 to 768px (md), 900px, 1023 to 1024px (lg, nav switches to frosted and desktop links), plus short-phone height queries for the scroll scenes.

| Name | Width | Key changes |
|---|---|---|
| Phone | under 640px | Hero 44px, section headings 36px, single column cards, solid nav with second tab row, WhatsApp as a circle |
| Large phone / tablet | 640 to 1023px | Two column card grids, gutters 24px, solid nav |
| Desktop | 1024px and up | Desktop nav links, frosted nav pill, three column pricing and steps |
| App phone | 720px and below | Side rail hidden, top bar and floating bottom bar, bottom sheets |

- Hero image keeps its 3:2 ratio and never crops oddly (`object-cover` in a fixed ratio frame).
- The comparison table narrows its mark columns and shortens headers ("CRM", "+ FC") on phones.
- Scroll scenes keep eyebrows clear of the two-row phone header (top padding 9.25rem under 768px).

## Iteration Guide

1. Read this file first, then check the matching source file in the repo before changing anything.
2. Work on one component at a time and use its token name from the front matter.
3. Decide which surface you are on (marketing, app, desk mock-up) and use that surface's tokens. Do not mix app blue-black panels into marketing cards or the reverse.
4. Reuse existing components (`Button`, `Input`, `Badge`, `Chip`, `Section`, `Row`, `PillRow`, `Switch`) rather than new one-off styles.
5. Check contrast, 44px targets, focus states and reduced motion before handing work over.
6. Run the voice rules over every visible line.
7. Anything that changes the repo or the live site goes through Gaffer and Torque, with Matt's yes.

## Known Gaps

- Marketing spacing has no named tokens; the scale listed is observed from utility classes.
- Two ambers remain on purpose: #d9a24b marketing and #e3a94f app. Whether to align the app is Matt's call.
- Toast styling was not inspected in detail.
- Light logo versions are approved but the site is dark only, so they are not used on the site today.
- Legacy desk tokens (pine, paper) remain in `styles.css`; they are not part of the current look.
- Hover states for cards and text links are minimal (underline on hover for text links); no separate pressed colours are defined beyond the press scale.
