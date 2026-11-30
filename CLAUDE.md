# ThemePicker

A tool for previewing a colour theme on mock pages. Repo: https://github.com/MatsJoh50/ThemePicker

## Commands
- `npm install`
- `npm run dev` (http://localhost:3000)
- `npm run build` and `npm run typecheck` to verify changes

## Structure
Next.js App Router with TypeScript (5.x).

- `app/page.tsx`: reads share parameters on the server
- `components/ThemePicker.tsx`: main state and views
- `components/Sidebar.tsx`: colours, presets, checks, export, share
- `components/ColorWheel.tsx`: angle = hue, radius = saturation, slider = brightness; ring of safe background swatches around it
- `components/CustomBuilder.tsx`: drag and drop (pointer events, for touch support)
- `components/mocks.tsx`: Business, Blog and Planner mock content
- `lib/color.ts`, `lib/export.ts`, `lib/share.ts`, `lib/blocks.tsx`

## Things to keep
- Colour roles are 60% base, 30% support, 10% accent.
- Golden wheel flow: the 60% base is chosen from a ring of 12 safe backgrounds (pale for a light base, deep for a dark base). Choosing one suggests the golden-angle support colour (base hue − 275°). Dragging the wheel then changes only the 30% support colour, and the 10% accent follows it by +137.5°.
- The background staying put while you drag is deliberate, not a bug. Before the ring, dragging also moved the background's hue; that was replaced on purpose.
- Every suggested starting palette (12 hues × light/dark) must pass the readability checks. Re-check all 24 if `SAFE_BASE` or `SUGGESTED_SUPPORT` in `lib/color.ts` change.
- Share links use `?c=&v=&l=`. Block ids in `lib/blocks.tsx` appear in links, so keep them stable.
- Opening a shared link must not overwrite the viewer's stored layout until they edit it.
- Exports: CSS, SCSS, Bootstrap 5, Tailwind v4, Material 3 (starter tokens only, not a full scheme).

## Status (2026-11-30)
- The Next.js conversion (PR #1) and the full colour wheel (PR #2) are merged into `main`.
- There are no automated tests in the repo.

## Not yet verified
- Finger dragging on a real touch device, including tapping the 28px background swatches around the wheel.
- Exported code has not been compiled in the target frameworks.

## Ideas discussed, not built
- Optional muted versions of colours, giving a 4-colour palette like https://eagleworks.co.uk/colourtool/
- Putting the app online so share links work for other people.
