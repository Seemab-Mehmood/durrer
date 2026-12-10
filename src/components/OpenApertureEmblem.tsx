import { useId } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';

/**
 * DURER — "The Open Aperture"
 * Isometric architectural frame + hinged inner doorway panel built on a golden-ratio (φ = 1.6180339887) grid.
 *
 * Geometry in 3D isometric space (viewBox 0 0 160 160, center 80, 80):
 *  - Isometric unit edge S = 62
 *  - Right wall lies in X-Z plane: X ∈ [0, S], Z ∈ [0, S]
 *  - Doorway aperture is an exact golden rectangle:
 *      height h = 46, width w = h / φ = 28.4296, margin = (S - w) / 2 = 16.7852
 *  - Door leaf is hinged vertically along the left doorway jamb (X = 16.7852, Y = 0, Z ∈ [0, h])
 *    and swings inward by θ ∈ [0°, 30°] around the vertical hinge axis:
 *      X(θ) = xHinge + w * cos(θ)
 *      Y(θ) = w * sin(θ)
 *    projected via standard isometric transform:
 *      px = 80 + (X - Y) * cos(30°)
 *      py = 142 - (X + Y) * sin(30°) - Z
 */

const PHI = (1 + Math.sqrt(5)) / 2; // 1.6180339887
const COS30 = Math.sqrt(3) / 2; // 0.8660254
const SIN30 = 0.5;

const CX = 80;
const CY = 80;
const S = 62;

// Isometric projection helper from 3D (X: right-up, Y: left-up, Z: up from bottom corner)
function iso(X: number, Y: number, Z: number): [number, number] {
  const x = CX + (X - Y) * COS30;
  const y = CY + S - (X + Y) * SIN30 - Z;
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}

// Golden-ratio doorway dimensions on the right isometric face (Y = 0)
const DOOR_H = 46;
const DOOR_W = DOOR_H / PHI; // 28.43 (exact φ ratio)
const DOOR_X0 = (S - DOOR_W) / 2; // 16.785
const DOOR_X1 = DOOR_X0 + DOOR_W; // 45.215

// Static isometric vertices
const P_TOP = iso(S, S, S); // (80, 18)
const P_TOP_R = iso(S, 0, S); // (133.69, 49)
const P_BOT_R = iso(S, 0, 0); // (133.69, 111)
const P_BOT = iso(0, 0, 0); // (80, 142)
const P_BOT_L = iso(0, S, 0); // (26.31, 111)
const P_TOP_L = iso(0, S, S); // (26.31, 49)
const P_CTR = iso(0, 0, S); // (80, 80)

// Inner golden-ratio frame inset on top face (scale 1/φ around center)
const G_IN = S * (1 - 1 / PHI) * 0.5; // 11.84
const TOP_GOLD_1 = iso(G_IN, G_IN, S);
const TOP_GOLD_2 = iso(S - G_IN, G_IN, S);
const TOP_GOLD_3 = iso(S - G_IN, S - G_IN, S);
const TOP_GOLD_4 = iso(G_IN, S - G_IN, S);

// Doorway aperture vertices (Y = 0)
const A_HB = iso(DOOR_X0, 0, 0); // Hinge bottom
const A_HT = iso(DOOR_X0, 0, DOOR_H); // Hinge top
const A_JB = iso(DOOR_X1, 0, 0); // Jamb bottom
const A_JT = iso(DOOR_X1, 0, DOOR_H); // Jamb top

// Acoustic baffle louvers on left face (X = 0, Y ∈ [8, S-8])
const LOUVER_Z = [16, 29, 42];
const LOUVERS = LOUVER_Z.map((z) => ({
  p1: iso(0, S - 7, z),
  p2: iso(0, 7, z),
}));

// Compute hinged door polygon path for angle theta (degrees, 0..30)
function buildDoorPath(deg: number): string {
  const rad = (deg * Math.PI) / 180;
  const xLatch = DOOR_X0 + DOOR_W * Math.cos(rad);
  const yLatch = DOOR_W * Math.sin(rad);
  const dBot = iso(xLatch, yLatch, 0);
  const dTop = iso(xLatch, yLatch, DOOR_H);
  return `M ${A_HB[0]} ${A_HB[1]} L ${A_HT[0]} ${A_HT[1]} L ${dTop[0]} ${dTop[1]} L ${dBot[0]} ${dBot[1]} Z`;
}

// Compute glowing vertical leading edge of swinging door
function buildDoorEdgePath(deg: number): string {
  const rad = (deg * Math.PI) / 180;
  const xLatch = DOOR_X0 + DOOR_W * Math.cos(rad);
  const yLatch = DOOR_W * Math.sin(rad);
  const dBot = iso(xLatch, yLatch, 0);
  const dTop = iso(xLatch, yLatch, DOOR_H);
  return `M ${dTop[0]} ${dTop[1]} L ${dBot[0]} ${dBot[1]}`;
}

// Compute illuminated floor threshold light spill path emerging from the open aperture
function buildLightSpillPath(deg: number): string {
  const t = Math.min(1, Math.max(0, deg / 30));
  const rad = (deg * Math.PI) / 180;
  const xLatch = DOOR_X0 + DOOR_W * Math.cos(rad);
  const yLatch = DOOR_W * Math.sin(rad);
  const dBot = iso(xLatch, yLatch, 0);
  // Subtle light fan projecting slightly onto the interior threshold floor
  const spillDepth = 16 * t;
  const innerJamb = iso(DOOR_X1, spillDepth, 0);
  return `M ${dBot[0]} ${dBot[1]} L ${A_JB[0]} ${A_JB[1]} L ${innerJamb[0]} ${innerJamb[1]} Z`;
}

const APERTURE_POLY = `${A_HB[0]},${A_HB[1]} ${A_HT[0]},${A_HT[1]} ${A_JT[0]},${A_JT[1]} ${A_JB[0]},${A_JB[1]}`;
const HEX_POLY = `${P_TOP[0]},${P_TOP[1]} ${P_TOP_R[0]},${P_TOP_R[1]} ${P_BOT_R[0]},${P_BOT_R[1]} ${P_BOT[0]},${P_BOT[1]} ${P_BOT_L[0]},${P_BOT_L[1]} ${P_TOP_L[0]},${P_TOP_L[1]}`;
const TOP_GOLD_POLY = `${TOP_GOLD_1[0]},${TOP_GOLD_1[1]} ${TOP_GOLD_2[0]},${TOP_GOLD_2[1]} ${TOP_GOLD_3[0]},${TOP_GOLD_3[1]} ${TOP_GOLD_4[0]},${TOP_GOLD_4[1]}`;

export interface OpenApertureEmblemProps {
  /** MotionValue driving the door swing angle from 0 to 30 degrees */
  doorAngle?: MotionValue<number>;
  /** MotionValue driving dock progress 0 (Hero 140px) -> 1 (Navbar 32px) */
  dockProgress?: MotionValue<number>;
  /** Static door angle in degrees when not scroll-driven */
  staticAngle?: number;
  /** Visual variant: full brand mark or architectural CAD wireframe watermark */
  variant?: 'brand' | 'wireframe';
  className?: string;
}

export function OpenApertureEmblem({
  doorAngle,
  dockProgress,
  staticAngle = 30,
  variant = 'brand',
  className = 'w-full h-full',
}: OpenApertureEmblemProps) {
  const uid = useId().replace(/:/g, '');

  // If no MotionValue is provided, render purely static SVG
  if (!doorAngle || !dockProgress) {
    return (
      <StaticApertureSvg
        uid={uid}
        angle={staticAngle}
        variant={variant}
        className={className}
      />
    );
  }

  return (
    <MotionApertureSvg
      uid={uid}
      doorAngle={doorAngle}
      dockProgress={dockProgress}
      className={className}
    />
  );
}

function MotionApertureSvg({
  uid,
  doorAngle,
  dockProgress,
  className,
}: {
  uid: string;
  doorAngle: MotionValue<number>;
  dockProgress: MotionValue<number>;
  className: string;
}) {
  // Pure MotionValue transforms — runs outside React render loop at 60/120fps
  const doorPath = useTransform(doorAngle, (deg) => buildDoorPath(deg));
  const doorEdgePath = useTransform(doorAngle, (deg) => buildDoorEdgePath(deg));
  const lightSpillPath = useTransform(doorAngle, (deg) => buildLightSpillPath(deg));

  // Displacement Cyan illumination intensifies as the inner door swings 0° -> 30°
  const apertureGlowOpacity = useTransform(dockProgress, [0, 0.15, 0.75, 1], [0.14, 0.35, 0.92, 1]);
  const chamberFillOpacity = useTransform(dockProgress, [0, 0.2, 1], [0.08, 0.45, 0.95]);
  const doorCyanOpacity = useTransform(dockProgress, [0, 0.3, 1], [0.15, 0.5, 0.95]);
  // Golden-ratio CAD construction lines visible at 140px Hero, fade out neatly before 32px Navbar dock
  const gridOpacity = useTransform(dockProgress, [0, 0.45, 0.75], [0.42, 0.18, 0]);
  // Slightly thicken strokes when scaled down to 32px so icon stays crisp & unmistakable
  const mainStrokeWidth = useTransform(dockProgress, [0, 1], [2.4, 5.2]);
  const louverStrokeWidth = useTransform(dockProgress, [0, 1], [2.2, 4.4]);

  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      role="img"
      aria-label="Durer Open Aperture isometric emblem"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <clipPath id={`aperture-clip-${uid}`}>
          <polygon points={APERTURE_POLY} />
        </clipPath>
        <linearGradient id={`cyan-chamber-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00E5FF" stopOpacity="1" />
          <stop offset="55%" stopColor="#00E5FF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`door-panel-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#141820" />
          <stop offset="100%" stopColor="#0A0C10" />
        </linearGradient>
        <filter id={`cyan-glow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle golden-ratio construction lines (visible in 140px Hero, fades out by 32px dock) */}
      <motion.g
        style={{ opacity: gridOpacity }}
        fill="none"
        stroke="#8E98A8"
        strokeWidth="0.75"
        strokeDasharray="2.5 3"
      >
        {/* Outer Dürer projective axes */}
        <line x1="80" y1="4" x2="80" y2="156" />
        <line x1="12" y1="41" x2="148" y2="119" />
        <line x1="148" y1="41" x2="12" y2="119" />
        {/* Golden-ratio construction circle (R = S / φ * 1.15) */}
        <circle cx="80" cy="80" r={Number((S / PHI * 1.38).toFixed(2))} stroke="#262C3A" strokeDasharray="none" />
        {/* Golden-ratio subdivision rhombus on top face */}
        <polygon points={TOP_GOLD_POLY} stroke="#00E5FF" strokeOpacity="0.45" strokeDasharray="none" />
      </motion.g>

      {/* Architectural frame dark body fill so watermark never bleeds through */}
      <polygon points={HEX_POLY} fill="#0A0C10" fillOpacity="0.92" />

      {/* Subtle face shading for architectural volume */}
      <polygon
        points={`${P_TOP[0]},${P_TOP[1]} ${P_TOP_R[0]},${P_TOP_R[1]} ${P_CTR[0]},${P_CTR[1]} ${P_TOP_L[0]},${P_TOP_L[1]}`}
        fill="#141820"
        fillOpacity="0.85"
      />
      <polygon
        points={`${P_TOP_L[0]},${P_TOP_L[1]} ${P_CTR[0]},${P_CTR[1]} ${P_BOT[0]},${P_BOT[1]} ${P_BOT_L[0]},${P_BOT_L[1]}`}
        fill="#0F131A"
      />

      {/* Acoustic damping louvers on left isometric face (Acoustic Amber #FF9F1C) */}
      <motion.g stroke="#FF9F1C" strokeLinecap="butt" style={{ strokeWidth: louverStrokeWidth }}>
        {LOUVERS.map((l, i) => (
          <line key={i} x1={l.p1[0]} y1={l.p1[1]} x2={l.p2[0]} y2={l.p2[1]} />
        ))}
      </motion.g>

      {/* Glowing Displacement Cyan inner chamber behind doorway */}
      <motion.polygon
        points={APERTURE_POLY}
        fill={`url(#cyan-chamber-${uid})`}
        filter={`url(#cyan-glow-${uid})`}
        style={{ opacity: chamberFillOpacity }}
      />

      {/* Clipped interior doorway assembly: light spill + swinging hinged door leaf */}
      <g clipPath={`url(#aperture-clip-${uid})`}>
        {/* Floor light beam inside chamber */}
        <motion.path
          d={lightSpillPath}
          fill="#00E5FF"
          style={{ opacity: apertureGlowOpacity }}
        />

        {/* Hinged inner doorway panel swinging inward 0° -> 30° */}
        <motion.path
          d={doorPath}
          fill={`url(#door-panel-${uid})`}
          stroke="#F4F6F9"
          strokeWidth="1.5"
          strokeLinejoin="miter"
        />

        {/* Illuminated Cyan wash across inner door panel as it opens */}
        <motion.path
          d={doorPath}
          fill="#00E5FF"
          fillOpacity="0.18"
          stroke="#00E5FF"
          strokeWidth="1.6"
          style={{ opacity: doorCyanOpacity }}
        />

        {/* Bright Displacement Cyan leading latch edge */}
        <motion.path
          d={doorEdgePath}
          fill="none"
          stroke="#00E5FF"
          strokeWidth="2.6"
          filter={`url(#cyan-glow-${uid})`}
          style={{ opacity: apertureGlowOpacity }}
        />
      </g>

      {/* Doorway frame surround (illuminates in Displacement Cyan as aperture opens) */}
      <motion.polygon
        points={APERTURE_POLY}
        fill="none"
        stroke="#00E5FF"
        strokeWidth="2.2"
        strokeLinejoin="miter"
        style={{ opacity: apertureGlowOpacity }}
      />

      {/* Hinge pin indicator on left vertical jamb */}
      <line
        x1={A_HB[0]}
        y1={A_HB[1]}
        x2={A_HT[0]}
        y2={A_HT[1]}
        stroke="#F4F6F9"
        strokeWidth="2.4"
      />

      {/* Outer isometric architectural monolith wireframe (Titanium White #F4F6F9) */}
      <motion.g
        fill="none"
        stroke="#F4F6F9"
        strokeLinejoin="miter"
        strokeLinecap="butt"
        style={{ strokeWidth: mainStrokeWidth }}
      >
        <polygon points={HEX_POLY} />
        <polyline points={`${P_TOP_L[0]},${P_TOP_L[1]} ${P_CTR[0]},${P_CTR[1]} ${P_TOP_R[0]},${P_TOP_R[1]}`} />
        <line x1={P_CTR[0]} y1={P_CTR[1]} x2={P_BOT[0]} y2={P_BOT[1]} />
      </motion.g>
    </svg>
  );
}

function StaticApertureSvg({
  uid,
  angle,
  variant,
  className,
}: {
  uid: string;
  angle: number;
  variant: 'brand' | 'wireframe';
  className: string;
}) {
  const doorD = buildDoorPath(angle);
  const edgeD = buildDoorEdgePath(angle);

  if (variant === 'wireframe') {
    return (
      <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
        {/* Extended Dürer projective sightlines & golden-ratio arcs */}
        <g fill="none" stroke="#8E98A8" strokeWidth="0.55" strokeDasharray="3 4">
          <line x1="80" y1="-20" x2="80" y2="180" />
          <line x1="-10" y1="28" x2="170" y2="132" />
          <line x1="170" y1="28" x2="-10" y2="132" />
          <circle cx="80" cy="80" r="72" strokeDasharray="2 5" />
          <circle cx="80" cy="80" r={Number((72 / PHI).toFixed(2))} />
          <polygon points={TOP_GOLD_POLY} stroke="#00E5FF" strokeOpacity="0.65" strokeDasharray="none" />
        </g>

        {/* Outer isometric frame wireframe */}
        <g fill="none" stroke="#F4F6F9" strokeWidth="0.9" strokeLinejoin="miter">
          <polygon points={HEX_POLY} />
          <polyline points={`${P_TOP_L[0]},${P_TOP_L[1]} ${P_CTR[0]},${P_CTR[1]} ${P_TOP_R[0]},${P_TOP_R[1]}`} />
          <line x1={P_CTR[0]} y1={P_CTR[1]} x2={P_BOT[0]} y2={P_BOT[1]} />
        </g>

        {/* Left face baffle louvers */}
        <g stroke="#FF9F1C" strokeWidth="0.8" strokeOpacity="0.7">
          {LOUVERS.map((l, i) => (
            <line key={i} x1={l.p1[0]} y1={l.p1[1]} x2={l.p2[0]} y2={l.p2[1]} />
          ))}
        </g>

        {/* Right face golden-ratio doorway + open hinged panel */}
        <polygon points={APERTURE_POLY} fill="none" stroke="#00E5FF" strokeWidth="1" />
        <path d={doorD} fill="#00E5FF" fillOpacity="0.06" stroke="#00E5FF" strokeWidth="0.9" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Durer Open Aperture emblem">
      <defs>
        <clipPath id={`static-clip-${uid}`}>
          <polygon points={APERTURE_POLY} />
        </clipPath>
      </defs>
      <polygon points={HEX_POLY} fill="#0A0C10" />
      <g stroke="#FF9F1C" strokeWidth="2.4">
        {LOUVERS.map((l, i) => (
          <line key={i} x1={l.p1[0]} y1={l.p1[1]} x2={l.p2[0]} y2={l.p2[1]} />
        ))}
      </g>
      <polygon points={APERTURE_POLY} fill="#00E5FF" fillOpacity="0.82" />
      <g clipPath={`url(#static-clip-${uid})`}>
        <path d={doorD} fill="#141820" stroke="#00E5FF" strokeWidth="1.8" />
        <path d={edgeD} fill="none" stroke="#00E5FF" strokeWidth="2.6" />
      </g>
      <polygon points={APERTURE_POLY} fill="none" stroke="#00E5FF" strokeWidth="2.2" />
      <g fill="none" stroke="#F4F6F9" strokeWidth="2.6" strokeLinejoin="miter">
        <polygon points={HEX_POLY} />
        <polyline points={`${P_TOP_L[0]},${P_TOP_L[1]} ${P_CTR[0]},${P_CTR[1]} ${P_TOP_R[0]},${P_TOP_R[1]}`} />
        <line x1={P_CTR[0]} y1={P_CTR[1]} x2={P_BOT[0]} y2={P_BOT[1]} />
      </g>
    </svg>
  );
}
