# DURER — Durer Systems, Inc. Web Application

Static-exportable **React 19 + TypeScript + Vite + Tailwind CSS + Motion (`motion/react`)** website engineered for zero-backend deployment on GitHub Pages with custom domain routing.

## Quick Start

```bash
npm install
npm run dev      # Local dev server
npm run build    # TypeScript check + static production export to ./dist
npm run preview  # Preview the static ./dist build locally
```

## Key Features

- **Scroll-Linked Open Aperture Emblem (`src/components/OpenApertureEmblem.tsx`, `src/components/ScrollDockSystem.tsx`)**:
  - Custom isometric geometric SVG emblem constructed on a golden-ratio ($\phi = 1.618$) grid with a hinged inner doorway panel.
  - Powered by `motion/react` (`useScroll`, `useTransform`, `useSpring`):
    1. At `scrollY = 0`, renders at `140px` beside the `"DURER"` geometric wordmark with pulsing ambient acoustic wave rings.
    2. Over the first `400px` of scroll, smoothly interpolates scale (`140px → 32px`), position, and rotation to dock pixel-accurately into the sticky top-left glassmorphic navbar while the hinged isometric door swings open `30°` and illuminates in Displacement Cyan (`#00E5FF`).
    3. Across deeper sections, rotates a subtle fixed architectural CAD wireframe watermark tied to `scrollYProgress`.
- **Interactive Data Center Rack Simulator (`src/components/RackSimulator.tsx`)**:
  - Sliders for server fan noise (`75–105 dB`), rack count (`1–2,000`), 19-inch baffle profile (`D-1 1U`, `D-2 2U`, `D-4 4U`), and baseline PUE (`1.08–1.65`).
  - Live broadband attenuation, aisle SPL + 85 dB compliance status, harvested micro-power for rack-level IoT telemetry, net PUE impact, 7-band octave spectrum analyzer, and real-time oscilloscope.
- **Architecture, Physics & 1U/2U Rack CAD (`src/components/ArchitecturePhysics.tsx`)**:
  - Interactive 4-stage boundary-layer electrostatic induction breakdown and switchable 19-inch EIA-310-D orthographic CAD drawings (`D-1 1U`, `D-2 2U`, `D-4 4U`).

## GitHub Pages Deployment (Custom Domain)

1. Update `public/CNAME` with your custom domain (currently set to `durer.systems`).
2. Push this directory as the root of your GitHub repository on branch `main`.
3. In GitHub **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
4. `.github/workflows/deploy.yml` automatically installs dependencies, runs `npm run build`, uploads `./dist`, and deploys to GitHub Pages.
5. Configure your domain's DNS (`A` records pointing to GitHub Pages IPs for apex domain, or `CNAME` for a subdomain) and enable **Enforce HTTPS**.

> **Note on simulated figures:** Acoustic attenuation, harvested micro-power, and PUE figures are generated from an illustrative engineering physics model (`src/lib/rackModel.ts`) for pre-production demonstration.
