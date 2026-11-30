# ThemePicker

A tool for previewing a colour theme on mock pages. Repo: https://github.com/MatsJoh50/ThemePicker

## Commands
- `npm install`
- `npm run dev` (http://localhost:3000)
- `npm test`, `npm run typecheck` and `npm run build` to verify changes

## Structure
Next.js App Router with TypeScript (5.x).

- `app/page.tsx`: reads share parameters on the server
- `components/ThemePicker.tsx`: main state and views
- `components/Sidebar.tsx`: colours, presets, checks, export, share
- `components/ColorWheel.tsx`: angle = hue, radius = saturation, slider = brightness; ring of safe background swatches around it
- `components/CustomBuilder.tsx`: drag and drop (pointer events, for touch support)
- `components/mocks.tsx`: Business, Blog and Planner mock content
- `lib/color.ts`, `lib/export.ts`, `lib/share.ts`, `lib/blocks.tsx`

## Tests
Vitest, for the pure code in `lib/` only. UI and pointer behaviour are checked by hand in a real browser (jsdom can't reproduce them).

- `tests/readability.test.ts`: every palette the golden wheel suggests passes `readabilityChecks` (the same checks the sidebar shows).
- `tests/share.test.ts`: fixed share links still read and write the same way, and no linked block id has been removed.
- `tests/export.test.ts`: snapshots of each export format.

If a test fails, fix the code, not the test. Change what a test expects only when the behaviour is meant to change, and say so in the commit. Update export snapshots with `npx vitest run -u` only after reviewing the new output.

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
- Unit tests cover `lib/` (see Tests). There is no CI, so run `npm test` before committing.
- 5 of the 8 presets fail a readability check (accent or support colour against the background); the tests don't cover presets.

## Not yet verified
- Finger dragging on a real touch device, including tapping the 28px background swatches around the wheel.
- Exported code has not been compiled in the target frameworks.

## Ideas discussed, not built
- Optional muted versions of colours, giving a 4-colour palette like https://eagleworks.co.uk/colourtool/
- Putting the app online so share links work for other people.
