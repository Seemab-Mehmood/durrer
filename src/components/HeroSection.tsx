import { useState, type RefObject } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react';
import { ArrowDown, ArrowRight, Activity } from 'lucide-react';
import { HeroAcousticCanvas } from './HeroCanvas';

interface HeroSectionProps {
  heroSlotRef: RefObject<HTMLDivElement | null>;
  dockProgress: MotionValue<number>;
  doorAngle: MotionValue<number>;
}

export function HeroSection({ heroSlotRef, dockProgress, doorAngle }: HeroSectionProps) {
  const [liveAngle, setLiveAngle] = useState('0.0');

  useMotionValueEvent(doorAngle, 'change', (v) => {
    setLiveAngle(v.toFixed(1));
  });

  // Ambient acoustic wave rings behind the 140px emblem fade cleanly as emblem undocks
  const ringsOpacity = useTransform(dockProgress, [0, 0.45], [1, 0]);
  const ringsScale = useTransform(dockProgress, [0, 0.45], [1, 0.72]);
  const scrollHintOpacity = useTransform(dockProgress, [0, 0.28], [1, 0]);

  return (
    <section
      id="top"
      className="relative z-10 border-b border-steel-hairline bg-cad-grid"
    >
      {/* Subtle radial vignette over grid */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(0,229,255,0.06),transparent_55%),linear-gradient(180deg,rgba(10,12,16,0.2)_0%,rgba(10,12,16,0.92)_100%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-12 pb-10 sm:px-6 md:pt-16 lg:px-8 lg:pt-20 lg:pb-12">
        {/* Top entity classification bar */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-steel-hairline pb-4 font-mono text-[11px] uppercase tracking-[0.18em]">
          <div className="flex items-center gap-2.5 text-displacement-cyan">
            <span className="h-2 w-2 bg-displacement-cyan shadow-[0_0_8px_#00E5FF]" />
            <span>Durer Systems, Inc. // Hyperscale Acoustic Infrastructure</span>
          </div>
          <span className="text-slate-telemetry">EIA-310-D · 19-IN RACK MODULAR</span>
        </div>

        {/* Main 2-column Hero Grid */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: 140px Emblem Lockup + Headline + CTAs */}
          <div className="lg:col-span-7">
            {/* Primary Scroll-0 Lockup: 140px Emblem Slot + Pulsing Wave Rings + Geometric DURER Wordmark */}
            <div className="mb-9 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
              {/* 140px x 140px Emblem Mount Point + Ambient Acoustic Wave Rings */}
              <div
                ref={heroSlotRef}
                data-dock-slot="hero"
                className="relative flex h-[140px] w-[140px] shrink-0 items-center justify-center"
              >
                {/* Ambient pulsing acoustic wave rings directly behind the 140px emblem */}
                <motion.div
                  style={{ opacity: ringsOpacity, scale: ringsScale }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  aria-hidden="true"
                >
                  {/* Concentric pulsing acoustic waves */}
                  <span
                    className="animate-acoustic-ring absolute h-[148px] w-[148px] rounded-full border border-acoustic-amber/45"
                    style={{ animationDelay: '0s' }}
                  />
                  <span
                    className="animate-acoustic-ring absolute h-[148px] w-[148px] rounded-full border border-displacement-cyan/40"
                    style={{ animationDelay: '1.13s' }}
                  />
                  <span
                    className="animate-acoustic-ring absolute h-[148px] w-[148px] rounded-full border border-acoustic-amber/30"
                    style={{ animationDelay: '2.26s' }}
                  />

                  {/* Static CAD golden-ratio reticle surrounding the 140px emblem */}
                  <svg
                    viewBox="0 0 184 184"
                    className="h-[184px] w-[184px] shrink-0 opacity-65"
                  >
                    <circle
                      cx="92"
                      cy="92"
                      r="86"
                      fill="none"
                      stroke="#262C3A"
                      strokeWidth="1"
                      strokeDasharray="3 5"
                    />
                    <circle
                      cx="92"
                      cy="92"
                      r="72"
                      fill="none"
                      stroke="#00E5FF"
                      strokeOpacity="0.22"
                      strokeWidth="0.75"
                    />
                    {/* Registration cross ticks */}
                    <path
                      d="M92 2V12 M92 172V182 M2 92H12 M172 92H182"
                      stroke="#8E98A8"
                      strokeWidth="1"
                    />
                  </svg>
                </motion.div>

                {/* Subtle ghost outline left behind once the emblem detaches & docks */}
                <motion.div
                  style={{ opacity: useTransform(dockProgress, [0.25, 0.75], [0, 0.45]) }}
                  className="pointer-events-none absolute inset-3 border border-dashed border-steel-hairline/90 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-telemetry/70">
                    DOCKED ↑
                  </span>
                </motion.div>
              </div>

              {/* Monumental Geometric Wordmark beside the 140px Emblem */}
              <div className="space-y-2.5">
                <div className="font-heading text-5xl font-semibold uppercase leading-none tracking-[0.3em] text-titanium-white sm:text-6xl">
                  DURER
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-telemetry">
                  <span>Open Aperture Architecture</span>
                  <span className="text-steel-hairline">/</span>
                  <span className="text-acoustic-amber">φ = 1.618 Grid</span>
                </div>
              </div>
            </div>

            {/* Hero Value Proposition */}
            <h1 className="font-heading text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-titanium-white sm:text-5xl lg:text-[3.5rem]">
              Quiet the hyperscale rack.{' '}
              <span className="text-displacement-cyan">Harvest the residue.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-telemetry sm:text-lg">
              Durer 1U and 2U rack-native baffles dissipate 75–105 dB server-fan noise inside the
              viscous boundary layer and convert acoustic pressure gradients into continuous{' '}
              <span className="text-titanium-white">displacement current</span> for wire-free IoT
              telemetry.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#simulator"
                className="inline-flex h-11 items-center gap-2.5 border border-displacement-cyan bg-displacement-cyan px-5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-obsidian-rack transition-colors hover:border-titanium-white hover:bg-titanium-white"
              >
                <span>Run Rack Simulator</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="#architecture"
                className="inline-flex h-11 items-center gap-2 border border-steel-hairline bg-carbon-baffle/80 px-5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-titanium-white transition-colors hover:border-displacement-cyan hover:text-displacement-cyan"
              >
                <span>Physics &amp; CAD Specs</span>
              </a>
            </div>
          </div>

          {/* Right Column: Live Boundary-Layer Acoustic-to-Displacement Schematic Card */}
          <div className="lg:col-span-5">
            <div className="cad-ticks border border-steel-hairline bg-carbon-baffle/90">
              <div className="flex items-center justify-between border-b border-steel-hairline bg-obsidian-rack/80 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
                <span className="flex items-center gap-2 text-titanium-white">
                  <Activity className="h-3.5 w-3.5 text-displacement-cyan" />
                  LIVE BOUNDARY-LAYER MODEL
                </span>
                <span className="text-acoustic-amber">f₀ = 1.0 kHz</span>
              </div>

              <div className="h-[260px] w-full bg-cad-grid-fine sm:h-[290px]">
                <HeroAcousticCanvas />
              </div>

              <div className="grid grid-cols-3 divide-x divide-steel-hairline border-t border-steel-hairline bg-obsidian-rack/80 font-mono text-[11px] font-tabular">
                <div className="px-3 py-2.5">
                  <div className="text-[9px] uppercase tracking-[0.14em] text-slate-telemetry">
                    Boundary δ
                  </div>
                  <div className="mt-0.5 text-titanium-white">0.069 mm</div>
                </div>
                <div className="px-3 py-2.5">
                  <div className="text-[9px] uppercase tracking-[0.14em] text-slate-telemetry">
                    Induction J_d
                  </div>
                  <div className="mt-0.5 text-displacement-cyan">3.42 nA/cm²</div>
                </div>
                <div className="px-3 py-2.5">
                  <div className="text-[9px] uppercase tracking-[0.14em] text-slate-telemetry">
                    Telemetry Rail
                  </div>
                  <div className="mt-0.5 text-acoustic-amber">3.3 V · 35 µW</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 4-cell CAD HUD Bar + Scroll-Dock Cue */}
        <div className="mt-12 grid grid-cols-2 gap-[1px] border border-steel-hairline bg-steel-hairline lg:grid-cols-4">
          <div className="bg-carbon-baffle/95 px-4 py-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
              Acoustic Envelope
            </div>
            <div className="mt-1 font-mono text-base font-medium font-tabular text-acoustic-amber">
              75 – 105 dB SPL
            </div>
          </div>
          <div className="bg-carbon-baffle/95 px-4 py-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
              Rack Modularity
            </div>
            <div className="mt-1 font-mono text-base font-medium font-tabular text-titanium-white">
              19-IN · 1U / 2U / 4U
            </div>
          </div>
          <div className="bg-carbon-baffle/95 px-4 py-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
              Displacement Law
            </div>
            <div className="mt-1 font-mono text-base font-medium font-tabular text-displacement-cyan">
              J_d = ε₀εᵣ ∂E/∂t
            </div>
          </div>
          <div className="bg-carbon-baffle/95 px-4 py-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
              Open Aperture State
            </div>
            <div className="mt-1 flex items-center justify-between font-mono text-base font-medium font-tabular">
              <span className="text-displacement-cyan">θ = {liveAngle}°</span>
              <motion.span
                style={{ opacity: scrollHintOpacity }}
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-slate-telemetry"
              >
                <span>Scroll</span>
                <ArrowDown className="h-3 w-3 text-displacement-cyan" />
              </motion.span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
