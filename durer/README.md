# DURER — Brand Identity System & Product Showcase

Durer Systems, Inc. · acoustic damping and displacement-current energy harvesting for hyperscale AI data centers.

## Run

No build step, no dependencies.

```bash
node serve.mjs 8765      # → http://localhost:8765
# or just open index.html (fonts load from Google Fonts; falls back to system fonts offline)
```

## Layout

| Path | Purpose |
|---|---|
| `theme.json` | Design tokens (source of truth): colors, type scale, spacing, borders, layout, motion |
| `styles/globals.css` | CSS variables, typography scale, 1px architectural grid utilities (`.grid-hairline`, `.hairline-*`, `.bg-blueprint`, `.ticks`) |
| `tailwind.config.js` | Tailwind theme generated from `theme.json` (`bg-obsidian-rack`, `text-muted`, `border-line`, `font-mono`, …) |
| `styles/site.css` | Landing page, simulator, spec sheet, brand section |
| `assets/brand/durer-lockup.svg` | Primary horizontal lockup (emblem + outlined wordmark, no font dependency) |
| `assets/brand/durer-icon.svg` | Standalone isometric doorway emblem |
| `assets/brand/durer-stencil.svg` / `-obsidian.svg` | Monochrome hardware stencil mark (bridged outline, true cut-out door) — titanium / obsidian |
| `assets/brand/favicon.svg` | 32 px favicon on an obsidian tile |
| `js/model.js` | Pure rack model (acoustics, harvesting, PUE). Node-testable: `require('./js/model.js')` |
| `js/hero.js` | Hero canvas: acoustic wave → boundary layer → displacement current → node |
| `js/calculator.js` | Rack calculator UI, spectrum + scope charts |
| `js/guidelines.js` | Click-to-copy swatches, EIA-310-D baffle CAD schematic generator |

## Brand rules in one screen

- **Color**: Obsidian Rack `#0A0C10` · Carbon Baffle `#141820` · Titanium White `#F4F6F9` · Slate Telemetry `#8E98A8` · Displacement Cyan `#00E5FF` · Acoustic Amber `#FF9F1C` · Steel Hairline `#262C3A`.
  Cyan = energy / active. Amber = acoustics / telemetry highlight.
- **Type**: Space Grotesk (headings) · Inter (body) · JetBrains Mono (metrics, equations, labels).
- **Logo**: clear space X = ½ emblem height on all sides; min size 120 px / 32 mm (lockup), 16 px / 5 mm (icon).
- **Borders**: always 1px `#262C3A`; shared cell borders via `gap: 1px` on a hairline background — never doubled.

## Simulator model — read this before quoting numbers

The calculator is an **illustrative engineering model**, not measured data. Assumptions are in
`DurerModel.ASSUMPTIONS` and are shown in the UI:

- Fan spectrum: fixed 7-band octave tilt; baffle attenuation is frequency-weighted (higher in mid/high bands) and improves with SPL (`0.6 + 0.4·(L−75)/30`). Headline dB is the energetic broadband difference.
- Aisle SPL adds a saturating reverberant build-up, `10·log10(1 + 0.25·√N)`.
- Harvest: `P = I · A · (1 − 10^(−ΔL/10)) · η`, with `I = 10^(L/10)·10⁻¹² W/m²`, A = 0.84 m² per rack, η = 4 / 6 / 8.5 % for D-1 / D-2 / D-4. One IoT node = 35 µW average.
- PUE: airside overhead recovered per dB above the 85 dB hearing-protection level, minus the fan-power cost of added static pressure (4 / 8 / 15 Pa at 2.76 m³/s), minus the (negligible) harvest credit.

Profile specs in the spec table (depth, mass, Δp, η) are placeholders for a pre-production concept. Replace them with lab data before external use.
