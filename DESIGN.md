# Design System — jobsdata.ai

## Product Context
- **What this is:** Labor market signals dashboard tracking AI's impact on employment through prediction graphs, task visualizers, and research evidence
- **Who it's for:** Funders, researchers, policymakers, journalists, curious people following AI economics
- **Space/industry:** AI labor economics, data journalism, research dashboards
- **Project type:** Data-heavy editorial site with interactive assessment tool

## Aesthetic Direction
- **Direction:** Bold editorial with playful personality
- **Decoration level:** Intentional — subtle background treatments (gradient orbs, grid patterns), meaningful animations, easter eggs
- **Mood:** Authoritative but alive. The site should feel like a carefully built research tool that rewards curiosity. Stripe's clarity meets editorial confidence meets hidden delight.
- **Personality elements:** 50+ microinteractions, Konami easter egg, ChatbotBuddy, SplitFlapWord ticker, spring/pop/burst animations on assessment pages. These are features, not decoration. Preserve them.

## Public copy

- Lead with one finding or question. Keep the header to a headline, a short caption and any caveat needed to read the number correctly.
- Name the group, period and unit once. Let the chart carry the values. A link can carry the methodology, competing explanations and citations.
- Define measures directly. Skip invented workplace stories and sample arithmetic in explanatory copy. Keep hypothetical examples in clearly labeled scenarios.
- Use plain, specific verbs. Say what changed and whether the figure is observed, estimated or forecast. Keep limits on causal claims next to the result.
- Check the source before calling a figure current. Date price quotes and changing forecasts. Retain the original dates on historical comparisons.
- Read the page at phone width. Cut repeated copy before reducing type size.

## Typography

### Shared typography
- **Headlines:** Use `publication-title` on ordinary public page H1s. It uses the Charter / Iowan / Georgia editorial stack (`--font-editorial`), the same family as the homepage cover. Heading scale, color and line-height come from the class, not per-page sizes.
- **Body, labels and navigation:** Use one native system sans (`--font-ui`). Use `publication-deck` for brief page introductions. Monospace is reserved for instrument-like data and code; use `font-mono` and `stat-number` for tabular figures, not as additional display families.
- **Shell:** Use the shared publication nav, paper, ink, and divider tokens. Avoid boilerplate eyebrow labels. Use accent color for a link, interaction, or meaning, not as a substitute for hierarchy.
- **Exceptions:** Keep the oversize homepage cover, wave, SplitFlap, Gob, playful motion, and specialist chart semantics. Social images are separate from public page typography.
- **Release check:** Compare actual desktop and phone-width views of the homepage, research, chart index, and a relevant detail. Check focus, overflow, and the primary action; carry the same check across rotating templates during weekly stewardship. Fonts must work without calling an external font provider.

### Cross-page consistency
- **Match the role, not every decoration.** A rotating word is part of its headline: match size, weight and baseline; retain the italic/color accent and the ribbon. Responsively size the whole headline together rather than shrinking a single phrase.
- **Read and reach the same content on a phone.** A wide data table can scroll within its own labeled region; the page itself must not scroll sideways. Wrap metadata and controls before truncating a label. Definitions need to open with touch and keyboard, not just hover.
- **Keep the wayfinding predictable.** Use one main landmark and one page-level heading. Section navigation gets its own label and should not obscure the global navigation. A destination’s name should match its purpose (e.g. Research library, not Sources).
- **Check data language as well as visual language.** Give percentages a denominator, dates a meaning (observed period, publication, or check), and projections a label. Keep the display title, metadata, breadcrumb and link destination aligned.
- **Run the layout smoke test**: `CHROME_PATH=/path/to/chrome node scripts/check-public-layout.mjs http://127.0.0.1:3000`. It samples high-value routes at 320, 390 and 1280 CSS px. Follow it with keyboard, mobile touch, and editorial review; a clean run is not a full accessibility or evidence audit.

### Type Scale (from tailwind.config.ts)
| Token | Size | Line Height | Usage |
|-------|------|-------------|-------|
| `3xs` | 9px | 1.4 | Micro labels |
| `2xs` | 10px | 1.4 | Badges, pill text |
| `xs` | 11px | 1.45 | Captions, footnotes |
| `sm` | 12px | 1.5 | Small labels, metadata |
| `base` | 13px | 1.6 | Default body |
| `md` | 14px | 1.6 | Slightly larger body |
| `lg` | 15px | 1.6 | Card body text |
| `xl` | 16px | 1.5 | Prominent body |
| `prose` | 17px | 1.6 | Long-form reading |
| `2xl` | 18px | 1.4 | Subheadings |
| `heading-sm` | 20px | 1.45 | Small section headings |
| `3xl` | 22px | 1.3 | — |
| `heading` | 24px | 1.35 | Standard section headings |
| `heading-lg` | 26px | 1.3 | — |
| `4xl` | 28px | 1.2 | — |
| `heading-xl` | 30px | 1.25 | Large section headings |
| `heading-2xl` | 32px | 1.2 | — |
| `title-sm` | 34px | 1.2 | — |
| `5xl` | 36px | 1.15 | Page titles |
| `title` | 40px | 1.15 | — |
| `6xl` | 44px | 1.1 | — |
| `7xl` | 56px | 1.05 | Hero display |

**Known issue:** The naming is non-monotonic (`title-sm` at 34px is larger than `heading-xl` at 30px). Prefer the named tokens (`heading-sm`, `heading`, `heading-lg`, `heading-xl`) for section headings, and `5xl`+ for page titles. Avoid using arbitrary `text-[42px]` — use the nearest scale token instead.

## Color

### Approach: Restrained with semantic meaning
Color earns its place. The base palette is minimal — most of the site is navy text on white with one indigo accent. Section-specific accent colors on the homepage create identity without chaos.

### Core Palette (from globals.css `:root`)
| Token | Hex | Usage |
|-------|-----|-------|
| `--foreground` | `#1a1a1a` | Body text |
| `--background` | `#ffffff` | Page background |
| `--heading` | `#2E3650` | Headings, dark text |
| `--accent` | `#5C61F6` | Primary accent (indigo) — links, buttons, highlights |
| `--accent-text` | `#4F52D4` | Darker accent for text on light backgrounds |
| `--accent-light` | `#eef0ff` | Accent tint for backgrounds |
| `--highlight` | `#F66B5C` | Coral highlight — sparingly, for emphasis |
| `--muted` | `#6b7280` | Secondary text |
| `--muted-light` | `#9ca3af` | Tertiary text, placeholders |
| `--muted-lighter` | `#d1d5db` | Borders, dividers |

### Signal Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `--signal-positive` | `#22c55e` | Good / up / growth |
| `--signal-negative` | `#ef4444` | Bad / down / risk |
| `--signal-warning` | `#f59e0b` | Caution / mixed |
| `--signal-positive-strong` | `#16a34a` | Strong positive emphasis |
| `--signal-negative-strong` | `#dc2626` | Strong negative emphasis |
| `--signal-positive-muted` | `#10B981` | Subtle positive |
| `--signal-warning-muted` | `#d97706` | Subtle warning |

### Section Accent Colors (homepage only)
These give each section its identity on the homepage. Use them ONLY on the homepage SectionBar components and their corresponding watermark icons.
| Section | Hex |
|---------|-----|
| Task Visualizer | `#3ECFAE` |
| Predictions | `#6B7BF7` |
| Demand Elasticity | `#34D399` |
| J-Curve | `#F7C96B` |
| Productivity | `#3B4494` |
| History | `#9A9AAF` |
| Signals | `#F26D6D` |

### Scorecard Score Bands
| Band | Hex | Usage |
|------|-----|-------|
| Getting Started | `#94a3b8` | Low exposure |
| Building Momentum | `#5C61F6` | Moderate exposure |
| AI-Powered | `#7c3aed` | High exposure |
| AI-Native | `#0891b2` | Very high exposure |

### Border Colors (from Tailwind config)
| Token | Value | Usage |
|-------|-------|-------|
| `border-divider` | `rgba(0,0,0,0.04)` | Subtle section dividers |
| `border-card` | `rgba(0,0,0,0.06)` | Card borders |
| `border-strong` | `rgba(0,0,0,0.08)` | Emphasized borders |

### Color Rules
- Never use color opacity via string concatenation (`color + "30"`). Use Tailwind opacity utilities (`bg-accent/30`) or CSS `color-mix()`.
- Assessment pages use `border-gray-100`, `border-gray-200`, `bg-gray-50` from Tailwind defaults — this is fine, keep it consistent within the assessment section.
- Signal colors are semantic. Do not use red for decoration or green for branding.

## Spacing

### Base Unit: 4px (Tailwind default)
The Tailwind spacing scale applies. No custom spacing tokens needed.

### Density: Comfortable
The site is data-dense but not cramped. Generous whitespace between sections, tighter within cards.

### Container Widths — Consistency Standard
| Context | Width | Tailwind Class |
|---------|-------|---------------|
| Main content (most pages) | 1152px | `max-w-6xl` |
| Long-form reading (explainers) | 740px | `max-w-[740px]` |
| Assessment pages | 1152px | `max-w-6xl` |
| Scorecard pages | 768px | `max-w-3xl` |

**Do NOT use** `max-w-[960px]` — this is an outlier. History page should be normalized to `max-w-[740px]` to match other explainer pages.

### Container Padding
Standard: `px-6 sm:px-10` (matches footer and homepage pattern)

### Spacing Direction
Use `mt-*` (margin-top) for vertical rhythm between sections, not `mb-*`. This creates a consistent "push down" pattern where each section declares its distance from the element above it.

**Known issue:** Some explainer pages use `mb-*` spacing. Normalize to `mt-*` for new work.

## Layout
- **Approach:** Grid-disciplined
- **Grid:** Single-column for content pages, responsive grid for homepage tiles and prediction cards
- **Max content width:** `max-w-6xl` (1152px) for dashboard pages, `max-w-[740px]` for reading pages
- **Border radius hierarchy:**
  - Cards: `rounded-lg` (8px) — standard across the site
  - Scorecard cards: `rounded-2xl` (16px) — larger for the hero scorecard treatment
  - Buttons: `rounded-lg` (8px)
  - Inputs: `rounded-lg` (8px)
  - Pills/badges: `rounded-full`
  - Never use `rounded-xl` (12px) on cards — pick `rounded-lg` or `rounded-2xl`, not in between

## Motion
- **Approach:** Intentional — motion is personality, not decoration
- **Global transition disable:** `* { transition: none; }` in globals.css prevents accidental CSS transitions. Interactive elements selectively re-enable transitions.
- **Easing:** Spring physics for assessment interactions (`spring-press`, `pill-pop`, `particle-burst`), CSS ease-out for general UI
- **Duration:** Micro interactions 100-200ms, entrance animations 300-500ms, scroll reveals 400-600ms
- **`prefers-reduced-motion`:** Must be respected. All animation classes should have reduced-motion fallbacks.
- **Rule:** Never remove existing animations without explicit approval. They are features.

## Assessment Page Patterns (Reference Standard)
The assessment pages represent the cleanest, most consistent design treatment on the site. Use these patterns as the reference when building new pages:

- **Container:** `max-w-6xl mx-auto px-6 sm:px-10`
- **Cards:** `bg-gray-50 border border-gray-100 rounded-lg p-6`
- **Buttons (primary):** `bg-accent hover:bg-[#4F52D4] text-white font-semibold px-7 py-3 rounded-lg`
- **Buttons (secondary):** `border border-gray-200 text-gray-700 hover:bg-gray-50 px-5 py-2.5 rounded-lg`
- **Inputs:** `bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 focus:border-accent focus:ring-2 focus:ring-accent/20`
- **H1:** `font-serif font-bold` with appropriate size token
- **Section headings:** `font-sans font-bold` (Inter)
- **Animations:** Spring-based micro-interactions on interactive elements. Subtle, physics-driven, not flashy.

## Known Inconsistencies — All Resolved
All 7 original inconsistencies have been fixed:

1. ~~H1 sizing chaos~~ — Fixed 2026-04-19. All standard pages now use `text-5xl sm:text-6xl font-extrabold font-serif`. Homepage hero remains intentionally unique.
2. ~~Serif usage inconsistent~~ — Fixed 2026-04-18. Inline `fontFamily` replaced with `font-serif` class.
3. ~~Inline font-family styles~~ — Fixed 2026-04-19. Future and Occupation Exposure subtitle paragraphs migrated. Assessment report pages retain inline styles (separate design system).
4. ~~Section heading weight mismatch~~ — Fixed 2026-04-18. Standardized on `font-bold` for section headings.
5. ~~Container width outlier~~ — Fixed 2026-04-18. History page normalized to `max-w-[740px]`.
6. ~~Spacing direction mixed~~ — Fixed 2026-04-18. Explainer pages converted to `mt-*`.
7. ~~Color opacity via string concatenation~~ — Fixed 2026-04-18. Migrated to `color-mix()`.

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-04-18 | Initial design system created | Codified existing patterns from consistency audit. Assessment pages serve as reference standard. No redesign — consistency enforcement only. |
| 2026-04-19 | H1 sizing normalized site-wide | All standard page H1s use `text-5xl sm:text-6xl font-extrabold font-serif`. Predictions, Task Visualizer, Reading List, Future, Occupation Exposure all aligned. |

### Research charts and explainers
- Make the first usable chart or interactive figure the next thing after the page title and a short scope line. Put sharing, score summaries, long notes and methodology after it; keep date, population, and evidence type with the figure.
- Use a source dot plot for separate studies, a line for comparable repeated measurements, and separate visual lanes when measurements have no honest common axis. Keep forecast and observation visually separate. Don’t promote one mixed weighted average above its evidence.
- Explainers share an editorial figure treatment, not a generic illustration: preserve each page’s native interaction, animation character, and reduced-motion behavior.
