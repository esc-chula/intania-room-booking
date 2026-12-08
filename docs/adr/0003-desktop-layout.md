# ADR 0003: Desktop renders the 1920 design scaled to fit

Status: Accepted. Not yet implemented. This reverses the fluid desktop approach in [docs/responsive-design.md](../responsive-design.md) once it is built. Mobile does not change.

## Context

The design has two frames only, a PC frame at 1920x1080 and a mobile frame. There is no intermediate desktop design. [docs/responsive-design.md](../responsive-design.md) filled that gap with a fluid desktop layout: `vw` units keyed to the 1920 frame and the Tailwind breakpoints `lg`, `xl`, and `2xl`.

Real desktop viewports are often not 1920 wide. A 1920 panel at 150% Windows scaling reports a 1280px viewport to the browser. Laptops are often 1366px or 1440px wide. At those widths the fluid layout does not match the frame, and matching it needs manual browser zoom. On a 1280px viewport that zoom is 67%, because 1280 divided by 1920 is 0.667.

The product wants every PC to show the 1920 design without the user zooming.

## Decision

On desktop, render the app at a fixed 1920px design width and scale it to fit the viewport, capped at 1:1. Mobile keeps the fluid, mobile-first layout.

| Viewport             | Layout                                        | Why                                                                    |
| -------------------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| Desktop below 1920px | The 1920 design scaled down to fit the width  | It is the only desktop design, so every PC shows the same frame        |
| Desktop at 1920px    | The 1920 design at 1:1                        | The frame at its native size                                           |
| Desktop above 1920px | The 1920 design at 1:1, centred, with margins | Scaling up past 1:1 softens the UI, so the cap holds it crisp          |
| Mobile               | The fluid, mobile-first layout, unchanged     | The mobile frame is a separate design and most users book from a phone |

The width that switches desktop (scaled) to mobile (fluid) is an open question. See below.

## Consequences

- Every desktop matches the 1920 frame. The zoom-to-match workaround goes away.
- No intermediate desktop design has to be drawn or maintained.
- Sub-1920 desktops render the whole UI smaller than designed. On a 1280px viewport the scale is 67%, so 12px text becomes 8px and a 44px tap target becomes 29px. This is a readability and touch cost, and it hits laptops and scaled displays, not 1920 monitors at 100%.
- Dialogs and popovers have to scale with the canvas. The app uses Radix (`src/components/ui/dialog.tsx`, `popover.tsx`), which renders them in a portal at the document root, outside any scaled wrapper. Without a change they render at full size over the scaled page. This is the main implementation risk, and the prototype shows it directly.
- The fluid desktop rules and the "known gaps" in [docs/responsive-design.md](../responsive-design.md) are superseded for desktop once this lands. The mobile rules in that document stay. The two documents are reconciled in the implementation pull request, not in this one.
- The `vw` widths in `src/components/layout/app-shell.tsx` and the desktop calendar sizing stop applying on desktop. They stay only where the fluid layout still runs, which is mobile.

## Options considered for the build

Viewport media queries and `vw` units both read the real window width, so a smaller desktop viewport renders the smaller layout even inside a 1920px box. Two ways make the app render as 1920 and then scale.

1. Scale a fixed 1920px container with a CSS transform. This needs the viewport breakpoints converted to container queries, the `vw` units swapped for the design pixels, and a `container` prop on the Radix dialogs and popovers so they render inside the scaled box. It is a larger component change with no iframe.
2. Render the app in an iframe sized to 1920px and scale the iframe. The iframe has its own 1920px viewport, so the existing components and their breakpoints work unchanged, and portals land inside the iframe and scale with it. The cost is iframe routing, scroll, focus, and file-download edge cases.

The choice between them is part of the build, under the Feature playbook.

## Alternatives rejected

- Keep the fluid layout and view the frame by browser zoom or by 100% Windows scaling. Rejected because the product wants every PC to match the frame with no user action.
- Scale to fit without the 1:1 cap, so the design scales up past 1920. Rejected because upscaling softens the UI on monitors wider than 1920.

## Open questions this creates

These are tracked in [docs/open-questions.md](../open-questions.md), questions 31 to 33.

- The width that switches desktop (scaled) to mobile (fluid).
- Whether the readability and 44px touch-target rules (responsive-design.md rules 4 and 5) are waived on scaled desktop, and down to what scale.
- Which build option, the CSS transform or the iframe.
