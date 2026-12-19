# DESIGN.md: Epoch (Warm Editorial Lab)

**Design Read:** Reading this as: Technical AI and Data Science study lab for Olympiad and university learners, in a Warm Editorial Lab style, dial ENERGY 1 / RHYTHM 2 / MOTION 2.

## Three Dials
- **ENERGY: 1 (Calm).** Editorial reading-room restraint suited to long mathematical study, derivations, and debugging without visual glare.
- **RHYTHM: 2 (Balanced).** Persistent Axiom vertical navigation sidebar paired with a slim context header and balanced 12-column / 2-column / single-column page compositions.
- **MOTION: 2 (Choreographed UI Transitions).** Crisp spring-physics transitions (`SPRING_CRISP`, `EASE_OUT_EXPO`) across the expanding vertical sidebar, sliding `layoutId` active pills, route transitions, drawers, modals, accordions, and staggered card reveals, honoring `MotionConfig reducedMotion="user"`.

## Identity & Brand
- **Name:** Epoch (`epoch` lowercase serif wordmark in `--font-serif`, no icon box)
- **Tagline:** Explore Python, Optimize Code, Harness AI
- **Identity Motif:** Warm paper surfaces, 1px hairline rules, ink-style SVG technical diagrams, and serif numerals (`--font-serif`) for Epoch indices, scores, and loss readouts.

## Color Tokens (WCAG AA Verified)
Palette cap: 1 primary terracotta accent (`#C0512F` + AA-tuned link ink) + 1 structural forest accent (`#2F5B4F` + dark-mode readable variant) over warm charcoal/paper neutrals.

### Dark Mode (Default: `:root` / `[data-theme="dark"]`)
- `--bg-canvas`: `#161513` (warm charcoal paper)
- `--bg-surface`: `#1E1C19` (cards, sidebar, notebook cells, panels)
- `--bg-surface-elevated`: `#25221E` (dropdowns, modals, hover states)
- `--fg-primary`: `#F4EFE6` (15.93:1 on canvas)
- `--fg-secondary`: `#C7BEB4` (9.95:1 on canvas)
- `--fg-muted`: `#9A9086` (5.83:1 on canvas, 5.43:1 on surface, 5.06:1 on elevated)
- `--accent-primary`: `#C0512F` (primary CTA fill with `#FFFFFF` ink at 4.71:1; large display numerals/borders)
- `--accent-ink`: `#D96B49` (terracotta ink for normal-size dark-mode links and underlines: 5.34:1 on canvas, 4.98:1 on surface)
- `--accent-secondary`: `#2F5B4F` (forest surface fill for passing/track tags with `#F4EFE6` ink at 6.72:1; structural rules)
- `--accent-secondary-ink`: `#7AB8A8` (readable forest ink on dark surfaces: 8.04:1 on canvas, 7.49:1 on surface)
- `--border-subtle`: `rgba(244, 239, 230, 0.10)`
- `--border-accent`: `rgba(217, 107, 73, 0.45)`

### Light Mode (`[data-theme="light"]`)
- `--bg-canvas`: `#FAF7F2` (warm off-white paper)
- `--bg-surface`: `#FAF7F2` (default flat cards and sidebar)
- `--bg-surface-elevated`: `#FFFFFF` (elevated cards, dropdowns, modals)
- `--fg-primary`: `#1C1A17` (16.25:1 on canvas)
- `--fg-secondary`: `#4A453F` (8.88:1 on canvas)
- `--fg-muted`: `#6E655E` (AA-adjusted muted ink: 5.33:1 on canvas, 5.70:1 on white)
- `--accent-primary`: `#C0512F` (primary CTA fill with `#FFFFFF` ink at 4.71:1)
- `--accent-ink`: `#B44827` (AA-adjusted terracotta ink for normal-size light-mode links: 5.04:1 on canvas)
- `--accent-secondary`: `#2F5B4F` (7.20:1 on canvas, 7.69:1 on white; `#FAF7F2` on `#2F5B4F` badge at 7.20:1)
- `--accent-secondary-ink`: `#2F5B4F`
- `--border-subtle`: `rgba(47, 91, 79, 0.12)`
- `--border-accent`: `rgba(180, 72, 39, 0.40)`

## Typography & Iconography
- `--font-serif`: `Newsreader`, `'Times New Roman'`, Georgia, serif
- `--font-sans`: `IBM Plex Sans`, `-apple-system`, BlinkMacSystemFont, system-ui, sans-serif
- `--font-mono`: `IBM Plex Mono`, ui-monospace, SFMono-Regular, monospace
- Scale (px): `12`, `14`, `16`, `20`, `28`, `40`, `56`, `80`
- Line heights: `1.6` prose, `1.2` display headings, `1.5` code cells.
- Uppercase metadata badges: `12px` with `0.06em` tracking (approved editorial taxonomy).
- Icons: Pure typography plus minimal purpose-written inline SVGs (no `lucide-react`).

## Layout, Elevation & Restraint
- Grid: 12-column CSS grid, `1200px` max content width, `24px` gutters.
- Responsive breakpoints: Desktop (`>= 1024px`, 12-col, `80px` section spacing), Tablet (`640px` to `1023px`, 8-col, `48px` spacing), Phone (`< 640px`, 4-col stack, `32px` spacing, ~33% reduced card padding, 44px min tap targets).
- Elevation: Level 0 (flat, hairline border, zero shadow) and Level 1 (raised modals/popovers/Socratic drawer only: `0 2px 16px rgba(28, 26, 23, 0.06)` light, `0 2px 16px rgba(0, 0, 0, 0.35)` dark).
- Prohibited: Gradients, `backdrop-filter: blur`, neumorphism, decorative glows, pill-shaped uniform cards, emojis, and em dashes.

## R-31 Design Decisions (One-Line Reasons)
- **Color (Warm Charcoal + Paper):** Low-glare warm surfaces prevent eye strain during long mathematical reading and Python debugging sessions.
- **Accent (Terracotta + Forest):** One primary action color (`#C0512F`) directs attention to the main CTA per view while forest (`#2F5B4F`) marks track tags, passing checks, and structural rules.
- **Typography (Newsreader + IBM Plex Sans/Mono):** Editorial serif headings and numerals give mathematical derivations typographic authority while IBM Plex Mono keeps tensor shapes and tracebacks scannable.
- **Layout (Axiom Vertical Sidebar + Original Multi-Route Studio):** Restores Axiom's hover/pin vertical left navigation (`/dashboard`, `/kurikulum`, `/notebooks`, `/datasets`, `/roadmap`, `/labs`, `/arena`, `/toolbox`, `/settings`, plus `/`, `/epoch/[slug]`, `/problems`, `/exam`, `/experiments`) inside Epoch's warm editorial design system.
- **Spacing & Elevation (Hairlines + Two Levels):** Flat hairline containers keep multi-pane reading and notebooks calm, reserving shadow solely for overlays and the floating Socratic tutor.
- **Diagrams & Marks (Inline Technical SVG):** `currentColor` ink schematics invert cleanly across dark and light themes without raster pixelation or decorative icons.
