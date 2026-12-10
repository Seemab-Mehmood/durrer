import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { OpenApertureEmblem } from './OpenApertureEmblem';

export interface ScrollMotionBindings {
  scrollY: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
  dockProgress: MotionValue<number>;
  doorAngle: MotionValue<number>;
  watermarkRotate: MotionValue<number>;
}

/**
 * Shared scroll-linked physics hook powered by motion/react:
 * - scrollY [0..400px] -> spring-smoothed dockProgress [0..1]
 * - doorAngle [0..30 deg] swings the inner isometric doorway open & illuminates in #00E5FF
 * - scrollYProgress [0..1] -> architectural wireframe watermark rotation across deep page sections
 */
export function useDurerScrollMotion(): ScrollMotionBindings {
  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();

  const smoothScrollY = useSpring(scrollY, {
    stiffness: prefersReduced ? 1000 : 210,
    damping: prefersReduced ? 100 : 32,
    mass: 0.45,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: prefersReduced ? 1000 : 120,
    damping: prefersReduced ? 100 : 28,
    mass: 0.5,
  });

  const dockProgress = useTransform(smoothScrollY, [0, 400], [0, 1], { clamp: true });
  const doorAngle = useTransform(dockProgress, [0, 1], [0, 30]);
  const watermarkRotate = useTransform(smoothProgress, [0, 1], [-18, 42]);

  return {
    scrollY,
    scrollYProgress: smoothProgress,
    dockProgress,
    doorAngle,
    watermarkRotate,
  };
}

/**
 * Fixed background architectural wireframe watermark of the Durer Open Aperture emblem.
 * Subtly rotates and drifts tied to scrollYProgress across deeper sections.
 */
export function BackgroundWireframeWatermark({
  scrollYProgress,
  watermarkRotate,
}: {
  scrollYProgress: MotionValue<number>;
  watermarkRotate: MotionValue<number>;
}) {
  const yDrift = useTransform(scrollYProgress, [0, 1], ['8vh', '-14vh']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1.06, 0.98]);
  const opacity = useTransform(scrollYProgress, [0, 0.12, 0.85, 1], [0.035, 0.085, 0.085, 0.05]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-end overflow-hidden pr-[4vw]"
      aria-hidden="true"
    >
      <motion.div
        style={{
          rotate: watermarkRotate,
          y: yDrift,
          scale,
          opacity,
          willChange: 'transform, opacity',
        }}
        className="h-[min(82vh,760px)] w-[min(82vh,760px)] shrink-0"
      >
        <OpenApertureEmblem variant="wireframe" staticAngle={30} className="h-full w-full" />
      </motion.div>
    </div>
  );
}

/**
 * Sticky glassmorphic enterprise navbar containing the 32px left dock target,
 * docked DURER wordmark, section anchors, live aperture readout, and CTA.
 */
export function StickyNavbar({
  dockSlotRef,
  dockProgress,
  doorAngle,
}: {
  dockSlotRef: RefObject<HTMLDivElement | null>;
  dockProgress: MotionValue<number>;
  doorAngle: MotionValue<number>;
}) {
  const [angleText, setAngleText] = useState('00.0');
  const [isDocked, setIsDocked] = useState(false);

  useMotionValueEvent(doorAngle, 'change', (latest) => {
    setAngleText(latest.toFixed(1).padStart(4, '0'));
  });

  useMotionValueEvent(dockProgress, 'change', (latest) => {
    setIsDocked(latest > 0.72);
  });

  // Navbar wordmark fades in smoothly as the 140px emblem finishes docking into the 32px slot
  const wordmarkOpacity = useTransform(dockProgress, [0.58, 0.95], [0, 1]);
  const wordmarkX = useTransform(dockProgress, [0.58, 0.95], [-10, 0]);
  const navBorderGlow = useTransform(dockProgress, [0.7, 1], [0, 1]);

  return (
    <header className="sticky top-0 z-40 border-b border-steel-hairline bg-obsidian-rack/80 backdrop-blur-md">
      {/* Subtle 1px Cyan progress line along bottom of navbar */}
      <motion.div
        style={{ scaleX: dockProgress, opacity: navBorderGlow, transformOrigin: 'left center' }}
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[1px] bg-displacement-cyan/70"
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        {/* Left: 32px emblem dock slot + docked geometric wordmark */}
        <a
          href="#top"
          className="group flex items-center gap-3 focus-visible:outline-1 focus-visible:outline-displacement-cyan focus-visible:outline-offset-4"
          aria-label="Durer Systems — Return to top"
        >
          {/* Exact 32px x 32px docking target */}
          <div
            ref={dockSlotRef}
            className="relative h-8 w-8 shrink-0"
            data-dock-slot="navbar"
            aria-hidden="true"
          >
            {/* Subtle CAD dock crosshairs visible before the emblem docks */}
            <motion.span
              style={{ opacity: useTransform(dockProgress, [0, 0.65, 0.9], [0.45, 0.35, 0]) }}
              className="pointer-events-none absolute inset-0 border border-dashed border-steel-hairline"
            />
          </div>

          <motion.div
            style={{ opacity: wordmarkOpacity, x: wordmarkX }}
            className="flex items-baseline gap-2.5"
          >
            <span className="font-heading text-base font-semibold uppercase tracking-[0.32em] text-titanium-white transition-colors group-hover:text-displacement-cyan">
              DURER
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-slate-telemetry sm:inline">
              SYSTEMS
            </span>
          </motion.div>
        </a>

        {/* Center: Section navigation anchors */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {[
            { href: '#simulator', label: 'Simulator' },
            { href: '#architecture', label: 'Physics' },
            { href: '#specs', label: '1U/2U CAD' },
            { href: '#brand', label: 'Identity' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-mono text-xs uppercase tracking-[0.16em] text-slate-telemetry transition-colors hover:text-displacement-cyan"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Live aperture state telemetry + primary CTA */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className="hidden items-center gap-2 border border-steel-hairline bg-carbon-baffle/80 px-2.5 py-1.5 font-mono text-[11px] font-tabular lg:flex"
            title="Live Open Aperture hinge angle tied to scroll position"
          >
            <span
              className={`h-1.5 w-1.5 ${
                isDocked
                  ? 'bg-displacement-cyan shadow-[0_0_8px_#00E5FF]'
                  : 'bg-acoustic-amber'
              }`}
            />
            <span className="text-slate-telemetry">APERTURE</span>
            <span className={isDocked ? 'text-displacement-cyan' : 'text-titanium-white'}>
              {angleText}°
            </span>
          </div>

          <a
            href="#simulator"
            className="inline-flex h-9 items-center border border-steel-hairline bg-transparent px-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-titanium-white transition-colors hover:border-displacement-cyan hover:text-displacement-cyan"
          >
            Rack Simulator
          </a>
        </div>
      </div>
    </header>
  );
}

/**
 * Single hardware-accelerated Open Aperture emblem rendered at fixed viewport coordinates.
 * Smoothly interpolates scale (140px -> 32px), position (Hero slot -> Navbar slot),
 * rotation (0 -> -14deg -> 0deg), and inner door angle (0 -> 30deg + Cyan illumination)
 * over the first 400px of scroll.
 */
export function FloatingDockedEmblem({
  heroSlotRef,
  dockSlotRef,
  dockProgress,
  doorAngle,
}: {
  heroSlotRef: RefObject<HTMLDivElement | null>;
  dockSlotRef: RefObject<HTMLDivElement | null>;
  dockProgress: MotionValue<number>;
  doorAngle: MotionValue<number>;
}) {
  const heroCenterX = useMotionValue(120);
  const heroCenterY = useMotionValue(220);
  const dockCenterX = useMotionValue(44);
  const dockCenterY = useMotionValue(32);
  const [measured, setMeasured] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const heroEl = heroSlotRef.current;
      const dockEl = dockSlotRef.current;
      if (!heroEl || !dockEl) return;

      const hRect = heroEl.getBoundingClientRect();
      const dRect = dockEl.getBoundingClientRect();

      // Document-invariant Hero center at scrollY = 0
      heroCenterX.set(hRect.left + hRect.width / 2);
      heroCenterY.set(hRect.top + window.scrollY + hRect.height / 2);

      // Fixed viewport Navbar dock center
      dockCenterX.set(dRect.left + dRect.width / 2);
      dockCenterY.set(dRect.top + dRect.height / 2);

      setMeasured(true);
    };

    measure();

    const ro = new ResizeObserver(measure);
    if (heroSlotRef.current) ro.observe(heroSlotRef.current);
    if (dockSlotRef.current) ro.observe(dockSlotRef.current);
    ro.observe(document.body);

    window.addEventListener('resize', measure, { passive: true });
    document.fonts?.ready.then(measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [heroSlotRef, dockSlotRef, heroCenterX, heroCenterY, dockCenterX, dockCenterY]);

  // Also ensure re-measurement shortly after layout settles on mobile/dynamic font swap
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  // Multi-input GPU transforms: exact center-to-center interpolation
  const x = useTransform([dockProgress, heroCenterX, dockCenterX], (vals) => {
    const [p, hx, dx] = vals as [number, number, number];
    return hx + (dx - hx) * p - 70;
  });

  const y = useTransform([dockProgress, heroCenterY, dockCenterY], (vals) => {
    const [p, hy, dy] = vals as [number, number, number];
    return hy + (dy - hy) * p - 70;
  });

  const scale = useTransform(dockProgress, [0, 1], [1, 32 / 140]);
  // Architectural projective rotation arc during docking flight, locking cleanly upright at 0°
  const rotate = useTransform(dockProgress, [0, 0.45, 1], [0, -14, 0]);

  return (
    <motion.a
      href="#top"
      aria-label="Durer Open Aperture Emblem — scroll to top"
      style={{
        x,
        y,
        scale,
        rotate,
        transformOrigin: 'center center',
        willChange: 'transform',
        opacity: measured ? 1 : 0,
      }}
      className="fixed top-0 left-0 z-50 block h-[140px] w-[140px] cursor-pointer focus-visible:outline-1 focus-visible:outline-displacement-cyan"
    >
      <OpenApertureEmblem doorAngle={doorAngle} dockProgress={dockProgress} />
    </motion.a>
  );
}
