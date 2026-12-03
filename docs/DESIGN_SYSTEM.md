# Design system — Creative Editorial Minimalism

Calm, editorial and confident: generous whitespace, light type weights, one warm accent used sparingly.

## Palette

| Token | Hex | Use |
| --- | --- | --- |
| Vermilion | `#F05A40` | Primary action, active nav underline, chart line, today marker |
| Deep Vermilion | `#B93824` | Accent text on light surfaces (AA contrast), destructive emphasis |
| Carbon | `#17191F` | Primary text (light), surface (dark) |
| Ivory | `#F7F5F0` | Page background (light) |
| White | `#FFFFFF` | Raised surfaces |
| Clay | `#F2D8CF` | Soft fills, chips, avatar initials |
| Graphite | `#686B73` | Secondary text |

Semantic tokens (`--bg`, `--surface`, `--fg`, `--fg-muted`, `--accent`, `--border`…) switch per theme in `src/styles/design-tokens.css`. Components use only semantic classes (`bg-surface`, `text-fg-muted`, `border-line`). Raw brand colours are reserved for fixed-colour elements such as permission chips.

## Themes

- **Light** is the primary reference. **Dark** uses Carbon surfaces with the same accent.
- The theme is chosen in two places:
  - Profile → Preferences: Light, Dark or Match system
  - the sun/moon toggle in the top navigation
- The wordmark and icon swap automatically between the black and white artwork.

## Public pages (landing, sign-in)

- **Identity.** A darker, cinematic expression of the brand:
  - Midnight Navy (`--public-navy: #0D1532`, sampled from the supplied artwork)
  - white type, the same Vermilion accent, and thin headings
- **Backgrounds.** The supplied images are used as-is with `object-fit: cover`. They are never stretched, recoloured or recreated. They ship as lossless WebP (pixel-identical to the supplied PNGs, about 45% smaller); lossy WebP was rejected because it smooths away the fine grid texture.
  - Below `lg`, the landing artwork moves into the page flow (cropped, aspect preserved) so it never sits behind text.
- **Fields.** Transparent fields with a hairline border and a vermilion focus ring. Labels are visually hidden but always present for screen readers.
- **Logo.** The white icon and wordmark are used unchanged. `BrandIconGlyph` sizes the icon by its visible glyph, because the file has transparent padding.
- **Scope.** The authenticated app keeps its warm ivory identity. Public styles live in `styles/public-pages.css` under `.public-surface`.

## Typography

- Figtree Variable.
- Display headings use weight 300 with tight tracking.
- Body text uses weight 400.
- Section labels use `type-label`: uppercase, tracked, small.
- Numbers use `tabular-nums`.

## Layout

- Page gutter is `clamp(16px, 4vw, 72px)`. The top nav is 76px high and sticky.
- Cards: `Card` (radius 10px, hairline border, soft shadow) with `CardHeader` or `SectionLabel`.
- Grids collapse to a single column below `lg`. The mobile nav opens from a menu button.

## Components (src/components/ui)

- **Actions:** Button (primary, outline, ghost, danger; sizes sm, md, lg, icon).
- **Form controls:** Input, Textarea, `Field` (label, hint, error, with ARIA wiring), Select, Switch, Checkbox, RadioGroup.
- **Overlays:** Dialog, Drawer, DropdownMenu, Tooltip.
- **Display:** Badge (tones), Progress.
- **Navigation:** UnderlineTabs, Segmented.
- **Shared:**
  - ConfirmDialog (optional type-to-confirm)
  - EmptyState, ErrorState, ListSkeleton
  - Pagination
  - SimulatedNote

## Accessibility (WCAG 2.2 AA)

- Visible focus rings on every interactive element, plus a skip link and landmarks.
- Every control has a label. Errors use `role="alert"` and are linked with `aria-describedby`.
- Sortable table headers expose `aria-sort`. The calendar is a `grid` with descriptive cell labels.
- Drag and drop has a keyboard sensor, and every drag action also has a menu equivalent.
- Colour is never the only signal: status badges always carry text.
- Reduced motion is respected (see Motion guidelines).
