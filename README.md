# ThemePicker

Tool to help you see the colour theme of your website or app.

## Features
- 60-30-10 colour roles, preset themes and a full colour wheel with golden-angle suggestions
- Business, Blog, Planner and Custom (drag and drop) previews
- Contrast checks
- Export to CSS, SCSS, Bootstrap 5, Tailwind v4 and Material 3 starter tokens
- Share links

## Run it
Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. For a production build: `npm run build && npm start`.

## Share links
`/?c=F7F3EC-2F4B5C-E07A5F&v=custom&l=kpi.f,bars.h`

| Part | Meaning |
|------|---------|
| `c`  | Base, support and accent colour (hex without `#`) |
| `v`  | View: `biz`, `blog`, `plan` or `custom` |
| `l`  | Custom layout only: block id plus `f` (full width) or `h` (half) |

Typed notes, ticked boxes and saved palettes are not part of the link.
