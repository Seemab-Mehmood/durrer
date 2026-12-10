import { useEffect, useMemo, useRef, useState } from 'react';
import { Sliders, AlertTriangle, CheckCircle2, Cpu, Zap, Wind } from 'lucide-react';
import {
  BAFFLE_PROFILES,
  MODEL_ASSUMPTIONS,
  OCTAVE_BANDS_HZ,
  computeRackTelemetry,
  formatPower,
  formatSigned,
  type BaffleProfileId,
  type RackModelOutput,
} from '../lib/rackModel';

const PRESETS: Array<{ label: string; noiseDb: number; racks: number; profile: BaffleProfileId; pue0: number }> = [
  { label: 'Edge Pod · 82 dB', noiseDb: 82, racks: 24, profile: 'D-1', pue0: 1.38 },
  { label: 'AI Cluster · 94 dB', noiseDb: 94, racks: 256, profile: 'D-2', pue0: 1.28 },
  { label: 'GB200 Hall · 103 dB', noiseDb: 103, racks: 1024, profile: 'D-4', pue0: 1.22 },
];

export function RackSimulator() {
  const [noiseDb, setNoiseDb] = useState<number>(94);
  const [racks, setRacks] = useState<number>(256);
  const [profile, setProfile] = useState<BaffleProfileId>('D-2');
  const [pue0, setPue0] = useState<number>(1.28);

  const telemetry = useMemo(
    () => computeRackTelemetry({ noiseDb, racks, profile, pue0 }),
    [noiseDb, racks, profile, pue0]
  );

  const attenBarPct = Math.min(100, (telemetry.deltaDb / 24) * 100);
  const roundedMwh = Math.round(telemetry.annualMwh);
  const formattedMwh =
    roundedMwh === 0
      ? '0'
      : `${roundedMwh < 0 ? '−' : '+'}${Math.abs(roundedMwh).toLocaleString('en-US')}`;

  return (
    <section
      id="simulator"
      className="relative z-10 border-b border-steel-hairline bg-carbon-baffle/85 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-displacement-cyan">
              01 // Telemetry Simulator
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.025em] text-titanium-white sm:text-4xl">
              Interactive Data Center Rack Simulator
            </h2>
            <p className="mt-3 text-base text-slate-telemetry">
              Dial server fan noise (75–105 dB) and hyperscale rack count to compute real-time
              broadband attenuation, harvested micro-power for rack-level IoT telemetry, and net PUE
              impact.
            </p>
          </div>

          {/* Quick Scenario Presets */}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => {
              const active =
                noiseDb === preset.noiseDb &&
                racks === preset.racks &&
                profile === preset.profile;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setNoiseDb(preset.noiseDb);
                    setRacks(preset.racks);
                    setProfile(preset.profile);
                    setPue0(preset.pue0);
                  }}
                  className={`cursor-pointer border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-displacement-cyan bg-displacement-cyan/15 text-displacement-cyan'
                      : 'border-steel-hairline bg-obsidian-rack text-slate-telemetry hover:border-slate-telemetry hover:text-titanium-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 1px Hairline CAD Grid: Controls (Left) + Outputs & Charts (Right) */}
        <div className="cad-ticks grid grid-cols-1 gap-[1px] border border-steel-hairline bg-steel-hairline lg:grid-cols-12">
          {/* LEFT: Controls Panel */}
          <div className="flex flex-col justify-between gap-7 bg-obsidian-rack p-6 lg:col-span-4">
            <div className="space-y-7">
              <div className="flex items-center justify-between border-b border-steel-hairline pb-3">
                <span className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-slate-telemetry">
                  <Sliders className="h-3.5 w-3.5 text-displacement-cyan" />
                  Cluster Parameters
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-telemetry">
                  40 kW / RACK
                </span>
              </div>

              {/* Fan Noise Slider (75 - 105 dB) */}
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label
                    htmlFor="sim-noise"
                    className="text-sm font-medium text-titanium-white"
                  >
                    Server Fan Noise
                  </label>
                  <output
                    htmlFor="sim-noise"
                    className="font-mono text-lg font-bold font-tabular text-acoustic-amber"
                  >
                    {noiseDb} dB
                  </output>
                </div>
                <input
                  id="sim-noise"
                  type="range"
                  min={75}
                  max={105}
                  step={1}
                  value={noiseDb}
                  onChange={(e) => setNoiseDb(Number(e.target.value))}
                  className="durer-slider amber-slider"
                />
                <div className="flex justify-between font-mono text-[10px] text-slate-telemetry font-tabular">
                  <span>75 dB</span>
                  <span className="text-acoustic-amber">85 dB OSHA</span>
                  <span>95 dB</span>
                  <span>105 dB</span>
                </div>
              </div>

              {/* Rack Count Slider (1 - 2000) */}
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label
                    htmlFor="sim-racks"
                    className="text-sm font-medium text-titanium-white"
                  >
                    Rack Count
                  </label>
                  <output
                    htmlFor="sim-racks"
                    className="font-mono text-lg font-bold font-tabular text-displacement-cyan"
                  >
                    {racks.toLocaleString('en-US')}
                  </output>
                </div>
                <input
                  id="sim-racks"
                  type="range"
                  min={1}
                  max={2000}
                  step={1}
                  value={racks}
                  onChange={(e) => setRacks(Number(e.target.value))}
                  className="durer-slider"
                />
                <div className="flex justify-between font-mono text-[10px] text-slate-telemetry font-tabular">
                  <span>1</span>
                  <span>500</span>
                  <span>1,000</span>
                  <span>2,000</span>
                </div>
              </div>

              {/* Baffle Form Factor Selector */}
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-titanium-white">
                  19-Inch Baffle Profile
                </legend>
                <div className="grid grid-cols-3 gap-[1px] border border-steel-hairline bg-steel-hairline">
                  {(Object.keys(BAFFLE_PROFILES) as BaffleProfileId[]).map((id) => {
                    const p = BAFFLE_PROFILES[id];
                    const selected = profile === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setProfile(id)}
                        aria-pressed={selected}
                        className={`cursor-pointer py-2.5 text-center font-mono transition-colors ${
                          selected
                            ? 'bg-displacement-cyan text-obsidian-rack'
                            : 'bg-carbon-baffle text-titanium-white hover:bg-carbon-baffle/70'
                        }`}
                      >
                        <div className="text-sm font-bold">{p.id}</div>
                        <div
                          className={`text-[10px] ${
                            selected ? 'text-obsidian-rack/80' : 'text-slate-telemetry'
                          }`}
                        >
                          {p.rackUnits}U · Δp {p.dpPa} Pa
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Baseline PUE Slider */}
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label
                    htmlFor="sim-pue"
                    className="text-sm font-medium text-titanium-white"
                  >
                    Facility Baseline PUE
                  </label>
                  <output
                    htmlFor="sim-pue"
                    className="font-mono text-base font-bold font-tabular text-titanium-white"
                  >
                    {pue0.toFixed(2)}
                  </output>
                </div>
                <input
                  id="sim-pue"
                  type="range"
                  min={1.08}
                  max={1.65}
                  step={0.01}
                  value={pue0}
                  onChange={(e) => setPue0(Number(e.target.value))}
                  className="durer-slider"
                />
                <div className="flex justify-between font-mono text-[10px] text-slate-telemetry font-tabular">
                  <span>1.08</span>
                  <span>1.25</span>
                  <span>1.45</span>
                  <span>1.65</span>
                </div>
              </div>
            </div>

            {/* Model Transparency Footer */}
            <div className="border-t border-steel-hairline pt-4 font-mono text-[11px] leading-relaxed text-slate-telemetry">
              Illustrative physics model: 40 kW AI racks, 0.84 m² active aperture/rack, 35 µW
              duty-cycled BLE/Thread telemetry node. Pre-production engineering simulation.
            </div>
          </div>

          {/* RIGHT: Telemetry Readouts + Live Spectrum & Oscilloscope */}
          <div className="flex flex-col bg-obsidian-rack lg:col-span-8">
            {/* Hero Attenuation Readout + Secondary KPI Grid */}
            <div className="grid grid-cols-1 gap-[1px] border-b border-steel-hairline bg-steel-hairline sm:grid-cols-3">
              {/* Primary Hero Metric: Broadband Acoustic Attenuation */}
              <div className="bg-carbon-baffle p-5 sm:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-telemetry">
                      Broadband Acoustic Attenuation ({telemetry.profile.id} ·{' '}
                      {telemetry.profile.rackUnits}U)
                    </div>
                    <div className="mt-1 flex items-baseline gap-2.5 font-mono font-tabular">
                      <span className="text-5xl font-semibold tracking-tight text-displacement-cyan sm:text-6xl">
                        −{telemetry.deltaDb.toFixed(1)}
                      </span>
                      <span className="text-lg text-slate-telemetry">dB</span>
                    </div>
                  </div>

                  {/* OSHA 85 dB Compliance Pill */}
                  <div className="flex flex-col items-start gap-1.5 sm:items-end">
                    <div
                      className={`inline-flex items-center gap-2 border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] ${
                        telemetry.aboveThresholdAfter
                          ? 'border-acoustic-amber/50 bg-acoustic-amber/10 text-acoustic-amber'
                          : 'border-displacement-cyan/50 bg-displacement-cyan/10 text-displacement-cyan'
                      }`}
                    >
                      {telemetry.aboveThresholdAfter ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>
                        Aisle: {telemetry.aisleBefore.toFixed(1)} → {telemetry.aisleAfter.toFixed(1)}{' '}
                        dB
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-telemetry font-tabular">
                      {telemetry.acousticPowerCutPct.toFixed(1)}% incident acoustic intensity damped
                    </span>
                  </div>
                </div>

                {/* Segmented CAD attenuation gauge bar */}
                <div className="relative mt-4 h-2 w-full bg-steel-hairline">
                  <div
                    className="h-full bg-displacement-cyan transition-[width] duration-200"
                    style={{ width: `${attenBarPct}%` }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(90deg, transparent 0 11px, #141820 11px 13px)',
                    }}
                  />
                </div>
              </div>

              {/* KPI 2: Harvested Micro-Power */}
              <div className="bg-carbon-baffle p-5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                  <Zap className="h-3.5 w-3.5 text-acoustic-amber" />
                  Harvested µ-Power / Rack
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold font-tabular text-acoustic-amber">
                  {formatPower(telemetry.harvestPerRackW)}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-telemetry font-tabular">
                  Fleet total:{' '}
                  <span className="text-titanium-white">{formatPower(telemetry.harvestTotalW)}</span>
                </div>
              </div>

              {/* KPI 3: IoT Telemetry Nodes */}
              <div className="bg-carbon-baffle p-5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                  <Cpu className="h-3.5 w-3.5 text-displacement-cyan" />
                  IoT Nodes / Rack
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold font-tabular text-titanium-white">
                  {telemetry.nodesPerRack < 10
                    ? telemetry.nodesPerRack.toFixed(1)
                    : Math.round(telemetry.nodesPerRack).toLocaleString('en-US')}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-telemetry font-tabular">
                  Fleet:{' '}
                  <span className="text-displacement-cyan">
                    {telemetry.totalNodes.toLocaleString('en-US')} nodes
                  </span>{' '}
                  @ 35 µW
                </div>
              </div>

              {/* KPI 4: PUE Impact & Annual Energy */}
              <div className="bg-carbon-baffle p-5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                  <Wind className="h-3.5 w-3.5 text-displacement-cyan" />
                  Net PUE Impact
                </div>
                <div
                  className={`mt-2 font-mono text-2xl font-semibold font-tabular ${
                    telemetry.pueDelta <= 0 ? 'text-displacement-cyan' : 'text-acoustic-amber'
                  }`}
                >
                  {formatSigned(telemetry.pueDelta, 4)}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-telemetry font-tabular">
                  {telemetry.pue0.toFixed(3)} →{' '}
                  <span className="text-titanium-white">{telemetry.pue1.toFixed(3)}</span> ·{' '}
                  {formattedMwh} MWh/yr
                </div>
              </div>
            </div>

            {/* Sub-Telemetry PUE & Current Strip */}
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-steel-hairline bg-obsidian-rack px-5 py-2.5 font-mono text-[11px] font-tabular text-slate-telemetry">
              <span>
                J_d RMS:{' '}
                <strong className="font-medium text-displacement-cyan">
                  {telemetry.displacementCurrentNaCm2.toFixed(2)} nA/cm²
                </strong>
              </span>
              <span>
                Cluster IT Load:{' '}
                <strong className="font-medium text-titanium-white">
                  {telemetry.itLoadMw.toFixed(telemetry.itLoadMw < 10 ? 2 : 1)} MW
                </strong>
              </span>
              <span>
                Airside recovery −{telemetry.pueBenefit.toFixed(4)} / Fan Δp +
                {telemetry.puePenalty.toFixed(4)}
              </span>
            </div>

            {/* Dual Real-Time Charts: Octave-Band Spectrum + Boundary-Layer Oscilloscope */}
            <div className="grid grid-cols-1 gap-[1px] bg-steel-hairline md:grid-cols-2">
              <div className="bg-carbon-baffle p-4">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                  <span>Octave-Band SPL Analyzer</span>
                  <span>
                    <span className="text-acoustic-amber">■ Before</span>{' '}
                    <span className="ml-2 text-displacement-cyan">■ After</span>
                  </span>
                </div>
                <OctaveSpectrumChart telemetry={telemetry} />
              </div>

              <div className="bg-carbon-baffle p-4">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-slate-telemetry">
                  <span>Real-Time Scope · p(t) &amp; J_d(t)</span>
                  <span className="text-displacement-cyan">LIVE SYNC</span>
                </div>
                <BoundaryScopeCanvas telemetry={telemetry} />
              </div>
            </div>

            {/* Governing Equations Bar */}
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-steel-hairline bg-obsidian-rack px-5 py-3 font-mono text-[11px] text-acoustic-amber">
              <span>I = 10^(L/10) · 10⁻¹² W/m²</span>
              <span>P_h = I · A · (1 − 10^(−ΔL/10)) · η</span>
              <span className="text-displacement-cyan">J_d = ε₀εᵣ ∂E/∂t</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Crisp SVG 7-band Octave SPL Spectrum Visualizer */
function OctaveSpectrumChart({ telemetry }: { telemetry: RackModelOutput }) {
  const w = 360;
  const h = 195;
  const pad = { l: 32, r: 10, t: 10, b: 24 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;
  const lo = 30;
  const hi = 110;

  const yPos = (db: number) => {
    const clamped = Math.min(hi, Math.max(lo, db));
    return pad.t + ph * (1 - (clamped - lo) / (hi - lo));
  };

  const yThresh = yPos(MODEL_ASSUMPTIONS.hearingThresholdDb);
  const groupW = pw / OCTAVE_BANDS_HZ.length;
  const barW = Math.min(16, groupW * 0.34);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-[195px] w-full"
      role="img"
      aria-label="Octave-band sound pressure level before and after Durer baffle attenuation"
    >
      {/* Horizontal dB gridlines */}
      {[30, 50, 70, 90, 110].map((v) => {
        const y = yPos(v);
        return (
          <g key={v}>
            <line x1={pad.l} y1={y} x2={w - pad.r} y2={y} stroke="#262C3A" strokeWidth="1" />
            <text
              x={pad.l - 6}
              y={y + 3}
              textAnchor="end"
              fill="#8E98A8"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9.5"
            >
              {v}
            </text>
          </g>
        );
      })}

      {/* 85 dB Hearing Protection Threshold Line */}
      <line
        x1={pad.l}
        y1={yThresh}
        x2={w - pad.r}
        y2={yThresh}
        stroke="#FF9F1C"
        strokeOpacity="0.7"
        strokeDasharray="4 4"
        strokeWidth="1"
      />
      <text
        x={w - pad.r - 2}
        y={yThresh - 4}
        textAnchor="end"
        fill="#FF9F1C"
        fontFamily="JetBrains Mono, monospace"
        fontSize="9"
      >
        85 dB LIMIT
      </text>

      {/* Band Bars */}
      {OCTAVE_BANDS_HZ.map((hz, i) => {
        const cx = pad.l + groupW * (i + 0.5);
        const yB = yPos(telemetry.beforeBands[i]);
        const yA = yPos(telemetry.afterBands[i]);
        const yBase = yPos(lo);

        return (
          <g key={hz}>
            {/* Before bar (Acoustic Amber) */}
            <rect
              x={cx - barW - 1}
              y={yB}
              width={barW}
              height={Math.max(1, yBase - yB)}
              fill="#FF9F1C"
              fillOpacity="0.28"
              stroke="#FF9F1C"
              strokeWidth="1"
            />
            {/* After bar (Displacement Cyan) */}
            <rect
              x={cx + 1}
              y={yA}
              width={barW}
              height={Math.max(1, yBase - yA)}
              fill="#00E5FF"
              fillOpacity="0.34"
              stroke="#00E5FF"
              strokeWidth="1"
            />
            {/* Frequency label */}
            <text
              x={cx}
              y={h - 6}
              textAnchor="middle"
              fill="#8E98A8"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9.5"
            >
              {hz >= 1000 ? `${hz / 1000}k` : hz}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Real-Time Oscilloscope Canvas synced to Simulator Inputs */
function BoundaryScopeCanvas({ telemetry }: { telemetry: RackModelOutput }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const telemetryRef = useRef(telemetry);
  telemetryRef.current = telemetry;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let running = false;
    let visible = true;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = r.width;
      height = r.height;
      cv.width = Math.max(1, Math.round(width * dpr));
      cv.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) draw(0.9);
    };

    const draw = (t: number) => {
      if (width <= 0 || height <= 0) return;
      const cur = telemetryRef.current;
      ctx.clearRect(0, 0, width, height);

      // Graticule grid
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += 32) {
        ctx.strokeStyle = x % 128 === 0 ? 'rgba(38,44,58,0.95)' : 'rgba(38,44,58,0.45)';
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += 24) {
        ctx.strokeStyle = 'rgba(38,44,58,0.45)';
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }

      const L = cur.input.noiseDb;
      const ampIn = 0.28 + (0.72 * (L - 75)) / 30;
      const ampOut = ampIn * Math.pow(10, -cur.deltaDb / 20);
      const uW = Math.max(0.5, cur.harvestPerRackW * 1e6);
      const ampJ = Math.min(1, Math.max(0.12, (Math.log10(uW) + 0.6) / 3.9));

      const laneP = height * 0.31;
      const laneJ = height * 0.76;
      const half = height * 0.2;

      // Center zero lines
      ctx.strokeStyle = 'rgba(142,152,168,0.3)';
      [laneP, laneJ].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      });

      const drawWave = (
        lane: number,
        amp: number,
        color: string,
        phaseShift: number,
        dash: number[],
        harmonicMode: 'acoustic' | 'current'
      ) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash(dash);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const s = x * 0.048 - t * 5.2 + phaseShift;
          const v =
            harmonicMode === 'acoustic'
              ? (Math.sin(s) + 0.34 * Math.sin(2.7 * s + 1) + 0.12 * Math.sin(6.5 * s)) / 1.46
              : (Math.sin(s) + 0.24 * Math.sin(3 * s)) / 1.24;
          const y = lane - half * amp * v;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      };

      drawWave(laneP, ampIn, '#FF9F1C', 0, [], 'acoustic');
      drawWave(laneP, ampOut, '#F4F6F9', 0, [4, 3], 'acoustic');
      drawWave(laneJ, ampJ, '#00E5FF', Math.PI / 2, [], 'current');

      // Labels
      const prms = (db: number) => 20e-6 * Math.pow(10, db / 20);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FF9F1C';
      ctx.fillText(`p_in ${prms(L).toFixed(2)} Pa`, 6, 13);
      ctx.fillStyle = '#F4F6F9';
      ctx.fillText(`p_out ${prms(L - cur.deltaDb).toFixed(2)} Pa`, 108, 13);
      ctx.fillStyle = '#00E5FF';
      ctx.fillText(
        `J_d ${cur.displacementCurrentNaCm2.toFixed(2)} nA/cm² (${formatPower(cur.harvestPerRackW)})`,
        6,
        height - 7
      );
    };

    const tick = (now: number) => {
      if (!running) return;
      draw(now / 1000);
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (prefersReduced || running || !visible || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    io.observe(cv);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    resize();
    if (prefersReduced) draw(0.9);
    else start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="h-[195px] w-full block"
      aria-label="Oscilloscope waveform showing acoustic pressure damping and induced displacement current"
    />
  );
}
