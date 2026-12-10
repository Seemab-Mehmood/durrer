/** Durer — Tailwind theme config. Reads the single source of truth: theme.json */
const theme = require('./theme.json');

const colors = {};
for (const [name, tok] of Object.entries(theme.color)) {
  colors[name] = tok.value;       // e.g. bg-obsidian-rack
  colors[tok.alias] = tok.value;  // e.g. bg-bg, text-muted, border-line
}

const fontSize = {};
for (const [name, t] of Object.entries(theme.fontSize)) {
  fontSize[name] = [t.size, { lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, fontWeight: String(t.weight) }];
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/**/*.js', './src/**/*.{js,jsx,ts,tsx,html}'],
  theme: {
    colors: { transparent: 'transparent', current: 'currentColor', ...colors },
    fontFamily: {
      heading: theme.font.heading.family.split(/,\s*(?![^']*')/),
      body: theme.font.body.family.split(/,\s*(?![^']*')/),
      mono: theme.font.mono.family.split(/,\s*(?![^']*')/)
    },
    fontSize,
    borderRadius: { none: '0', sm: theme.radius.sm, DEFAULT: theme.radius.sm },
    borderColor: { DEFAULT: colors['steel-hairline'], ...colors },
    extend: {
      maxWidth: { page: theme.layout.maxWidth },
      spacing: { gutter: theme.layout.gutter, grid: theme.layout.gridUnit },
      transitionTimingFunction: { durer: theme.motion.ease },
      backgroundImage: {
        // 1px architectural grid, 8px cell / 64px major
        blueprint:
          'linear-gradient(to right, rgba(38,44,58,.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(38,44,58,.55) 1px, transparent 1px)'
      },
      backgroundSize: { blueprint: '64px 64px' }
    }
  },
  plugins: []
};
