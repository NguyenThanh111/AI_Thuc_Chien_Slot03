# Design System: RoomBook — Campus Study Space

## 1. Visual Theme & Atmosphere

An architectural, editorial campus utility with confident asymmetric layouts, crisp hairline borders, and tactile micro-motion. The atmosphere is clinical yet inviting — like a modern Scandinavian architecture studio or university design library with daylight, concrete-white surfaces, and deep maritime ink.

- **Density:** Daily App Balanced (`5/10`) — generous breathing room on landing/overview sections, crisp tabular precision inside the 10-hour schedule grid and booking ledger.
- **Variance:** Offset Asymmetric (`7/10`) — left-anchored split hero with inline image typography, 7:5 editorial bento splits, 2-column zig-zag narrative blocks; zero generic 3-equal-card rows.
- **Motion:** Fluid CSS + GSAP Spring Choreography (`6/10`) — weighty deceleration curves, staggered cascade reveals on scroll, hardware-accelerated `transform`/`opacity` only, full `prefers-reduced-motion` support.

## 2. Color Palette & Roles

Single-accent neutral architecture. Warm/cool gray drift is prohibited; every neutral belongs to the Cool Zinc/Slate family. Pure black (`#000000`) and neon/purple hues are strictly forbidden.

- **Canvas White** (`#F8F9FA`) — Primary application canvas and page background.
- **Pure Surface** (`#FFFFFF`) — Elevated containers, schedule table card, booking dialog, and input surfaces.
- **Mist Surface** (`#F1F4F8`) — Subtle structural bands, toolbar containers, pill badges, and table header fill.
- **Charcoal Ink** (`#18181B`) — Primary body and display ink (Zinc-900/950 depth, never `#000000`).
- **Muted Steel** (`#525D70`) — Secondary body text, room metadata, helper copy, and captions.
- **Whisper Border** (`rgba(24, 24, 27, 0.09)`) — 1px structural borders, table gridlines, and card hairlines.
- **Architectural Navy** (`#1D2B44`, saturation ~40%) — Singular primary accent for CTAs, active navigation indicators, active filter chips, focus rings, and owner booking indicators.
- **Deep Maritime** (`#111C30`) — Hover/pressed depth of the primary Architectural Navy accent.
- **Occupied Slate** (`#E8EDF5` fill / `#334155` ink) — Desaturated neutral tint for other users' occupied slots (`"Bận"`), visually distinct from the user's own active bookings without introducing a second high-saturation accent.
- **Status Tints (Semantic Only, Desaturated):**
  - **Active Confirm** (`#E7F3EE` fill / `#1E5641` ink) — Active booking badge and confirmation banner.
  - **Cancelled Ash** (`#F1F5F9` fill / `#64748B` ink) — Cancelled booking badge and historical ledger rows.
  - **Alert Crimson** (`#FEF2F2` fill / `#991B1B` ink / `#FECACA` border) — Inline form validation and 400/403/409 server error messages.

## 3. Typography Rules

- **Display / Headlines:** `Bricolage Grotesque` (weights 600, 700, 800) with fallback `Be Vietnam Pro` for Vietnamese diacritics — track-tight (`-0.03em`), controlled `clamp()` scaling, hierarchy driven by weight and ink contrast rather than oversized shouting.
- **Body / UI:** `Be Vietnam Pro` (weights 400, 500, 600, 700) — full Vietnamese glyph coverage, relaxed line-height (`1.62`), body copy constrained to `65ch` max-width.
- **Monospace / Tabular Data:** `JetBrains Mono` (weights 500, 600) — mandatory for all times (`08:00`, `09:30–10:30`), dates (`03/12/2026`), room capacities (`06 chỗ`), durations, and HTTP/status metadata using `font-variant-numeric: tabular-nums`.
- **Banned:** `Inter`, generic serif fonts (`Times New Roman`, `Georgia`, `Garamond`, `Palatino`), and serif fonts inside dashboards or booking tables.

## 4. Component Stylings

- **Buttons:** Flat architectural pills (`border-radius: 9999px`) or crisp rounded rectangles (`12px` inside dialogs/forms). Zero neon outer glow. Tactile press feedback (`transform: translateY(1px) scale(0.985)` on `:active`). Minimum `44px` height for all interactive buttons and filter chips.
- **Cards & Containers:** Used only when elevation communicates structural hierarchy. Generously rounded corners (`20px–28px`) with background-tinted whisper shadows (`0 8px 30px -10px rgba(29, 43, 68, 0.08)`). Inside high-density views (`Lịch của tôi`, schedule rows), favor `1px` top/bottom hairline dividers and negative space over nested card boxes.
- **Hero Section (Signature Inline Image Typography):**
  - Left-aligned asymmetric 2-column split (never centered).
  - Small rounded architectural room thumbnails (`height: 0.88em`, `border-radius: 12px`) embedded inline directly between words in the display headline, stacking gracefully below/inline on viewports `< 768px`.
  - Strict zero-overlap spatial rule: no text is overlaid on photographs. Every visual and copy block occupies its own dedicated zone.
  - Maximum 1 primary CTA in the hero (`Đặt phòng ngay`). Zero scroll-cue filler text.
- **Inputs & Dialog Forms:** Labels strictly above inputs (no floating labels), optional helper text below, inline error messages right beneath the offending control. `2px` Architectural Navy focus ring (`outline-offset: 2px`). Booking form uses native `<dialog>` with blurred neutral backdrop, keyboard focus trap, `Esc` dismissal, and focus restoration to the invoking button.
- **Loading States:** Dimension-matched skeletal shimmer bars (3-row skeleton for the 10-column schedule table, card skeletons for `Lịch của tôi`) using CSS gradient shimmer — zero circular spinners.
- **Empty States:** Composed architectural SVG illustration paired with concise next-step copy and a direct `"Đặt phòng"` primary action.
- **Error States:** Clear, specific inline error text mapped directly from server responses (`400`, `401`, `403`, `404`, `409`) without losing user form input on conflict.

## 5. Layout Principles

- **Grid-First Architecture:** CSS Grid for all page structures, asymmetric bento splits (`7fr 5fr`, `1.25fr 1fr`), and zig-zag feature bands. Zero `calc()` flexbox percentage hacks.
- **No 3-Column Equal Card Grids:** Every multi-item editorial section uses either asymmetric 2-column splits, offset zig-zag rows, or a 2x2 architectural showcase grid.
- **Containment & Viewport Safety:** Content contained inside `max-width: 1320px` centered container with responsive horizontal padding. Full-height shells use `min-height: 100dvh` (never `100vh`).
- **Responsive Collapse (`< 768px`):** All multi-column grids collapse cleanly to 1 column. Zero horizontal page overflow (`overflow-x: clip`). The 10-column hourly schedule table scrolls smoothly inside its own bordered scroll container with a sticky room column on the left. Navigation collapses into an accessible mobile drawer menu with `44px` minimum touch targets.

## 6. Motion & Interaction

- **Physics & Curves:** Custom spring-inspired cubic-bezier (`cubic-bezier(0.22, 1, 0.36, 1)`) for UI transitions and GSAP `power3.out` / `back.out(1.2)` choreography for section reveals. No linear easing on interactive controls.
- **Perpetual Micro-Interactions:** Subtle infinite status pulse on the live availability indicator dot (`08:00–18:00 · Asia/Ho_Chi_Minh`) and smooth skeletal shimmer sweep while fetching live Postgres data.
- **Staggered Orchestration:** Lists, room cards, and booking ledger items cascade in with `60ms–90ms` stagger intervals rather than popping in abruptly.
- **Performance & Accessibility:** Animate exclusively `transform` and `opacity`. Honor `@media (prefers-reduced-motion: reduce)` by disabling all non-essential transitions, pulses, and GSAP animations.

## 7. Anti-Patterns (Strictly Banned)

- No emojis anywhere in UI copy, labels, or buttons (use crisp architectural 1.75px stroke SVGs).
- No `Inter` font and no generic serif fonts (`Times New Roman`, `Georgia`, `Garamond`).
- No pure black (`#000000`) backgrounds or text.
- No purple/blue neon aesthetics, glowing shadows, or multi-stop gradient headers.
- No overlapping text on photographs — clean spatial separation always.
- No 3-column equal card rows.
- No centered Hero layouts.
- No fabricated metrics or vanity statistics (only real, grounded product facts: 3 rooms, 08:00–18:00, 15-minute increments, 4-hour maximum).
- No `LABEL // YEAR` clichés or AI marketing filler ("Elevate", "Seamless", "Unleash", "Next-Gen").
- No scroll cues ("Scroll to explore", bouncing arrows, chevrons).
- No generic circular loading spinners.
- No broken external image links.
