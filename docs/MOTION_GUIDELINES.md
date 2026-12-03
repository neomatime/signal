# Motion guidelines

Motion explains change; it never decorates. All values come from `src/config/motion.config.ts`.

## Tokens

| Token | Value | Used for |
| --- | --- | --- |
| `DURATION.hover` | 130 ms | Hover/press colour changes |
| `DURATION.small` | 180 ms | Small state swaps (icons, chips) |
| `DURATION.dropdown` | 200 ms | Menus, popovers, theme-toggle icon |
| `DURATION.modal` | 240 ms | Dialogs |
| `DURATION.page` | 260 ms | Route transitions |
| `DURATION.drawer` | 300 ms | Side drawers |
| `DURATION.reveal` | 320 ms | Staggered card reveals |
| `DURATION.chart` | 500 ms | Chart draw-in |
| `EASE.entrance` | `[0.16, 1, 0.3, 1]` | Things arriving |
| `EASE.exit` | `[0.4, 0, 1, 1]` | Things leaving (exits are faster) |
| `SPRING` | stiffness 420 / damping 38 | Shared-layout motion (nav underline, segmented controls) |

## Patterns

- **Page enter:** fade with an 8–10px rise; exit is shorter and has no rise.
- **Stagger:** `Stagger` / `StaggerItem`, 50ms between children. Use it for the first render of a page, never for list updates.
- **Navigation underline:** shared `layoutId` spring between tabs.
- **Agent typing:** `TypewriterText` for AI replies, with the full text available immediately to screen readers.
- **Drag and drop:** the dragged chip follows the pointer, and the day under it highlights with the soft accent tint.

## Public pages

- **Landing entrance:**
  1. The navigation fades in.
  2. The eyebrow, heading, description and buttons rise in sequence.
  3. The four features stagger in, 90ms apart.
  - The background image is never animated.
- **Landing to login:** the landing content exits upward while the two background images crossfade (700ms). The sign-in header and form then reveal.
- **Login to app:** the form fades out, a layer in the app's background colour fades in (450ms), and the Overview takes over. The timing runs on a timer rather than animation callbacks, so it always completes.
- **Dropdowns:** a 220ms fade, a small rise and scale, and a 180° chevron turn.
- **Sign-in feedback:** validation messages expand into place, and the show/hide password icon crossfades.

## Reduced motion

- `MotionConfig reducedMotion` follows Profile → Motion: "Match system", "Reduced" or "Full".
- When motion is reduced:
  - transforms are removed and only opacity fades remain
  - `html[data-reduced-motion]` also disables CSS transitions
- Never put essential information only in an animation.
