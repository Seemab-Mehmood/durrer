import { useMemo, useState } from 'react';
import { Layers, Radio, Cpu, ShieldCheck } from 'lucide-react';
import {
  BAFFLE_PROFILES,
  computeRackTelemetry,
  formatPower,
  type BaffleProfileId,
} from '../lib/rackModel';

interface PhysicsStage {
  id: number;
  code: string;
  title: string;
  equation: string;
  metric: string;
  description: string;
  color: 'amber' | 'cyan';
}

const PHYSICS_STAGES: PhysicsStage[] = [
  {
    id: 0,
    code: 'STAGE 01',
    title: 'Incident Axial-Fan Wave',
    equation: 'I = p²_rms / (ρ₀ c₀)',
    metric: '75 – 105 dB SPL',
    description:
      'High-RPM counter-rotating server fans emit broadband pressure fluctuations concentrated between 250 Hz and 4 kHz directly into the hot-aisle exhaust plane.',
    color: 'amber',
  },
  {
    id: 1,
    code: 'STAGE 02',
    title: 'Viscous Boundary-Layer Damping',
    equation: 'δ_ν = √(2ν / ω)',
    metric: 'δ ≈ 69 µm @ 1 kHz',
    description:
      'Micro-perforated acoustic channels match the Stokes viscous boundary-layer thickness, forcing oscillating air particles into controlled laminar shear dissipation with minimal static-pressure penalty (4–8 Pa).',
    color: 'amber',
  },
  {
    id: 2,
    code: 'STAGE 03',
    title: 'Electrostatic Displacement Induction',
    equation: 'J_d = ε₀ ε_r (∂E / ∂t)',
    metric: '4.0 – 8.5% η_conv',
    description:
      'Acoustic pressure modulation across pre-polarized fluoropolymer electret membranes varies the inter-electrode air gap d(t), driving continuous Maxwell displacement current through the collector stack.',
    color: 'cyan',
  },
  {
    id: 3,
    code: 'STAGE 04',
    title: 'Autonomous IoT Telemetry Rail',
    equation: 'P_rail = η_rect · ∫ J_d · V dt',
    metric: '3.3 V · 35 µW / node',
    description:
      'An ultra-low-quiescent synchronous rectifier charges a solid-state buffer capacitor, powering rack-level BLE 5.3 / Thread thermal, Δp, and vibration telemetry without PoE drops or lithium cells.',
    color: 'cyan',
  },
];

export function ArchitecturePhysics() {
  const [activeStage, setActiveStage] = useState<number>(2);
  const [cadProfile, setCadProfile] = useState<BaffleProfileId>('D-2');

  const specRows = useMemo(() => {
    const ids: BaffleProfileId[] = ['D-1', 'D-2', 'D-4'];
    return ids.map((id) => ({
      profile: BAFFLE_PROFILES[id],
      ref90: computeRackTelemetry({ noiseDb: 90, racks: 100, profile: id, pue0: 1.3 }),
    }));
  }, []);

  const activeCad = BAFFLE_PROFILES[cadProfile];

  return (
    <>
      {/* ==================== ARCHITECTURE & PHYSICS BREAKDOWN ==================== */}
      <section
        id="architecture"
        className="relative z-10 border-b border-steel-hairline bg-obsidian-rack py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-3xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-displacement-cyan">
              02 // Architecture &amp; Physics
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.025em] text-titanium-white sm:text-4xl">
              Boundary-Layer Electrostatic Induction
            </h2>
            <p className="mt-3 text-base text-slate-telemetry">
              Conventional acoustic foam traps heat, sheds particulates into servers, and wastes
              acoustic energy. Durer replaces porous foam with a solid-state micro-perforated
              electrode architecture that turns acoustic attenuation directly into sensing power.
            </p>
          </div>

          {/* Interactive 4-Stage Pipeline Cards */}
          <div className="grid grid-cols-1 gap-[1px] border border-steel-hairline bg-steel-hairline md:grid-cols-2 lg:grid-cols-4">
            {PHYSICS_STAGES.map((stage) => {
              const isSelected = activeStage === stage.id;
              const isCyan = stage.color === 'cyan';
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  aria-pressed={isSelected}
                  className={`group flex cursor-pointer flex-col justify-between p-6 text-left transition-colors ${
                    isSelected
                      ? 'bg-carbon-baffle ring-1 ring-inset ring-displacement-cyan/70'
                      : 'bg-carbon-baffle/55 hover:bg-carbon-baffle'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                      <span className={isCyan ? 'text-displacement-cyan' : 'text-acoustic-amber'}>
                        {stage.code}
                      </span>
                      <span className="text-slate-telemetry font-tabular">{stage.metric}</span>
                    </div>
                    <h3 className="mt-3 font-heading text-lg font-medium text-titanium-white">
                      {stage.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-telemetry">
                      {stage.description}
                    </p>
                  </div>

                  <div
                    className={`mt-5 border border-steel-hairline bg-obsidian-rack px-3 py-2 font-mono text-xs font-medium ${
                      isCyan ? 'text-displacement-cyan' : 'text-acoustic-amber'
                    }`}
                  >
                    {stage.equation}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Electrostatic Cross-Section Diagram */}
          <div className="cad-ticks mt-8 border border-steel-hairline bg-carbon-baffle/85">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-steel-hairline bg-obsidian-rack px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="text-titanium-white">
                CELL CROSS-SECTION // BOUNDARY-LAYER TRANSDUCER MECHANISM
              </span>
              <span className="text-displacement-cyan">
                INSPECTING: {PHYSICS_STAGES[activeStage].code} — {PHYSICS_STAGES[activeStage].title}
              </span>
            </div>

            <div className="overflow-x-auto bg-cad-grid-fine p-4 sm:p-6">
              <ElectrostaticPhysicsSvg activeStage={activeStage} onSelectStage={setActiveStage} />
            </div>

            {/* Key Architectural Differentiators */}
            <div className="grid grid-cols-1 gap-[1px] border-t border-steel-hairline bg-steel-hairline sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Zero Particulate Shedding',
                  body: 'All-metal & PTFE-sealed channels eliminate fiberglass erosion inside cleanroom halls.',
                },
                {
                  icon: Layers,
                  title: 'Sub-8 Pa Backpressure',
                  body: 'Open geometric louvers preserve ASHRAE thermal airflow margins across 40 kW+ racks.',
                },
                {
                  icon: Radio,
                  title: 'Self-Powered Telemetry',
                  body: 'Broadcasts exhaust ΔT, acoustic SPL, and static Δp over BLE 5.3 with zero rack cabling.',
                },
                {
                  icon: Cpu,
                  title: 'Drop-In EIA-310-D Fit',
                  body: 'Tool-less cage-nut rail mount installs into existing 19-inch racks in under 90 seconds.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="bg-obsidian-rack p-5">
                    <Icon className="h-4 w-4 text-displacement-cyan" />
                    <h4 className="mt-3 font-heading text-sm font-medium text-titanium-white">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-telemetry">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 19-INCH 1U/2U RACK MODULARITY & CAD ==================== */}
      <section
        id="specs"
        className="relative z-10 border-b border-steel-hairline bg-carbon-baffle/85 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-displacement-cyan">
                03 // Mechanical Modularity
              </p>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.025em] text-titanium-white sm:text-4xl">
                19-Inch 1U / 2U Rack Modularity &amp; CAD Schematics
              </h2>
              <p className="mt-3 text-base text-slate-telemetry">
                Engineered natively for EIA-310-D 19-inch cabinets (482.60 mm panel width, 450.85 mm
                clear aperture). Stack 1U, 2U, and 4U baffle blades modularly across rear exhaust
                zones.
              </p>
            </div>

            {/* Interactive CAD Profile Switcher */}
            <div className="inline-flex border border-steel-hairline bg-obsidian-rack p-1">
              {(['D-1', 'D-2', 'D-4'] as BaffleProfileId[]).map((id) => {
                const p = BAFFLE_PROFILES[id];
                const active = cadProfile === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCadProfile(id)}
                    aria-pressed={active}
                    className={`cursor-pointer px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? 'bg-displacement-cyan font-bold text-obsidian-rack'
                        : 'text-slate-telemetry hover:text-titanium-white'
                    }`}
                  >
                    {p.id} ({p.rackUnits}U)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Orthographic CAD Blueprint */}
          <div className="cad-ticks border border-steel-hairline bg-obsidian-rack">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-steel-hairline px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="text-titanium-white">
                DWG NO. DS-BF-{activeCad.rackUnits}U-001 · {activeCad.label.toUpperCase()}
              </span>
              <span className="text-slate-telemetry">
                HEIGHT {activeCad.heightMm.toFixed(2)} MM · DEPTH {activeCad.depthMm} MM · MASS{' '}
                {activeCad.massKg} KG
              </span>
            </div>

            <div className="overflow-x-auto bg-cad-grid p-4">
              <RackCadBlueprint profileId={cadProfile} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-steel-hairline px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-telemetry">
              <span>{activeCad.summary}</span>
              <span className="text-acoustic-amber">ALL DIMENSIONS IN MM · EIA-310-D NATIVE</span>
            </div>
          </div>

          {/* Full 1U / 2U / 4U Engineering Spec Matrix */}
          <div className="mt-8 overflow-x-auto border border-steel-hairline bg-obsidian-rack">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-steel-hairline bg-carbon-baffle font-mono text-[11px] uppercase tracking-[0.14em] text-slate-telemetry">
                  <th className="w-[34%] px-5 py-3.5 font-medium">Specification Parameter</th>
                  {specRows.map(({ profile }) => (
                    <th
                      key={profile.id}
                      className={`border-l border-steel-hairline px-5 py-3.5 font-medium ${
                        profile.id === cadProfile ? 'text-displacement-cyan' : 'text-titanium-white'
                      }`}
                    >
                      {profile.id} · {profile.rackUnits}U
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-hairline text-sm">
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">Rack Height (EIA-310-D)</td>
                  {specRows.map(({ profile }) => (
                    <td
                      key={profile.id}
                      className="border-l border-steel-hairline px-5 py-3 font-mono text-xs font-tabular text-titanium-white"
                    >
                      {profile.rackUnits}U · {profile.heightMm.toFixed(2)} mm
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">Panel Width / Clear Aperture</td>
                  <td
                    colSpan={3}
                    className="border-l border-steel-hairline px-5 py-3 font-mono text-xs font-tabular text-titanium-white"
                  >
                    482.60 mm (19.00 in) / 450.85 mm (17.75 in) · Mounting Pitch 465.10 mm
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">Chassis Depth / Mass</td>
                  {specRows.map(({ profile }) => (
                    <td
                      key={profile.id}
                      className="border-l border-steel-hairline px-5 py-3 font-mono text-xs font-tabular text-titanium-white"
                    >
                      {profile.depthMm} mm · {profile.massKg.toFixed(1)} kg
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">
                    Broadband Attenuation @ 90 dB<sup>†</sup>
                  </td>
                  {specRows.map(({ profile, ref90 }) => (
                    <td
                      key={profile.id}
                      className="border-l border-steel-hairline px-5 py-3 font-mono text-xs font-semibold font-tabular text-displacement-cyan"
                    >
                      −{ref90.deltaDb.toFixed(1)} dB
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">
                    Harvested Power @ 90 dB (0.84 m² rack)<sup>†</sup>
                  </td>
                  {specRows.map(({ profile, ref90 }) => (
                    <td
                      key={profile.id}
                      className="border-l border-steel-hairline px-5 py-3 font-mono text-xs font-semibold font-tabular text-acoustic-amber"
                    >
                      {formatPower(ref90.harvestPerRackW)} / rack
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">Added Static Pressure (Δp)</td>
                  {specRows.map(({ profile }) => (
                    <td
                      key={profile.id}
                      className="border-l border-steel-hairline px-5 py-3 font-mono text-xs font-tabular text-titanium-white"
                    >
                      {profile.dpPa} Pa @ 2.76 m³/s
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-slate-telemetry">Telemetry &amp; Power Bus</td>
                  <td
                    colSpan={3}
                    className="border-l border-steel-hairline px-5 py-3 font-mono text-xs text-titanium-white"
                  >
                    BLE 5.3 / OpenThread · I²C Auxiliary Header · 3.3 V Regulated Micro-Rail (Zero
                    External Power)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[11px] text-slate-telemetry">
            † Reference outputs derived from the Durer rack telemetry model at 90 dB broadband fan
            input (illustrative pre-production target parameters).
          </p>
        </div>
      </section>
    </>
  );
}

/** Interactive SVG Schematic of Boundary-Layer Electrostatic Induction */
function ElectrostaticPhysicsSvg({
  activeStage,
  onSelectStage,
}: {
  activeStage: number;
  onSelectStage: (stage: number) => void;
}) {
  const zoneStyle = (stage: number, color: string) => ({
    opacity: activeStage === stage ? 1 : 0.42,
    stroke: activeStage === stage ? color : '#262C3A',
    transition: 'opacity 200ms ease, stroke 200ms ease',
    cursor: 'pointer',
  });

  return (
    <svg
      viewBox="0 0 960 270"
      className="h-auto w-full min-w-[620px]"
      role="img"
      aria-label="Four-stage cross-section of Durer boundary-layer acoustic damping and electrostatic displacement-current induction"
    >
      <defs>
        <marker
          id="ph-arr-a"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 1L8 4L0 7z" fill="#FF9F1C" />
        </marker>
        <marker
          id="ph-arr-c"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 1L8 4L0 7z" fill="#00E5FF" />
        </marker>
        <pattern
          id="ph-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="6" stroke="#8E98A8" strokeWidth="0.7" strokeOpacity="0.6" />
        </pattern>
      </defs>

      {/* STAGE 01: Incident Acoustic Wave Zone */}
      <g
        style={zoneStyle(0, '#FF9F1C')}
        onClick={() => onSelectStage(0)}
      >
        <rect
          x="16"
          y="24"
          width="206"
          height="214"
          fill="#0A0C10"
          fillOpacity="0.72"
          strokeWidth={activeStage === 0 ? 1.5 : 1}
        />
        <text
          x="28"
          y="46"
          fill="#FF9F1C"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="600"
        >
          01 // INCIDENT FAN SPL
        </text>
        {/* Wavefronts */}
        {[58, 92, 126, 160].map((x, idx) => (
          <path
            key={x}
            d={`M ${x} 76 Q ${x + 12} 130 ${x} 184`}
            fill="none"
            stroke="#FF9F1C"
            strokeWidth="1.6"
            strokeOpacity={0.38 + idx * 0.18}
          />
        ))}
        <line
          x1="44"
          y1="130"
          x2="208"
          y2="130"
          stroke="#FF9F1C"
          strokeWidth="1.4"
          markerEnd="url(#ph-arr-a)"
        />
        <text
          x="28"
          y="218"
          fill="#8E98A8"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
        >
          p(t): 75–105 dB BROADBAND
        </text>
      </g>

      {/* STAGE 02: Micro-Perforated Viscous Boundary Layer */}
      <g
        style={zoneStyle(1, '#FF9F1C')}
        onClick={() => onSelectStage(1)}
      >
        <rect
          x="238"
          y="24"
          width="216"
          height="214"
          fill="#0A0C10"
          fillOpacity="0.72"
          strokeWidth={activeStage === 1 ? 1.5 : 1}
        />
        <text
          x="250"
          y="46"
          fill="#FF9F1C"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="600"
        >
          02 // VISCOUS SHEAR LAYER
        </text>
        {/* Micro-perforated plate */}
        <line
          x1="262"
          y1="66"
          x2="262"
          y2="196"
          stroke="#F4F6F9"
          strokeWidth="4"
          strokeDasharray="10 7"
        />
        {/* Laminar viscous channels */}
        {[82, 106, 130, 154, 178].map((y) => (
          <g key={y}>
            <rect x="266" y={y - 6} width="168" height="12" fill="url(#ph-hatch)" stroke="#262C3A" />
            <line
              x1="268"
              y1={y}
              x2="424"
              y2={y}
              stroke="#FF9F1C"
              strokeWidth="1.1"
              strokeDasharray="6 4"
            />
          </g>
        ))}
        <text
          x="250"
          y="218"
          fill="#8E98A8"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
        >
          δ_ν = √(2ν/ω) ≈ 69 µm
        </text>
      </g>

      {/* STAGE 03: Electrostatic Displacement-Current Electrode Stack */}
      <g
        style={zoneStyle(2, '#00E5FF')}
        onClick={() => onSelectStage(2)}
      >
        <rect
          x="470"
          y="24"
          width="230"
          height="214"
          fill="#0A0C10"
          fillOpacity="0.72"
          strokeWidth={activeStage === 2 ? 1.5 : 1}
        />
        <text
          x="482"
          y="46"
          fill="#00E5FF"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="600"
        >
          03 // ELECTROSTATIC STACK
        </text>
        {/* Upper & Lower Electrodes */}
        <rect x="492" y="72" width="186" height="12" fill="#00E5FF" fillOpacity="0.22" stroke="#00E5FF" />
        <rect x="492" y="176" width="186" height="12" fill="#00E5FF" fillOpacity="0.22" stroke="#00E5FF" />
        {/* Oscillating Electret Membrane */}
        <path
          d="M 492 130 Q 538 112 585 130 T 678 130"
          fill="none"
          stroke="#F4F6F9"
          strokeWidth="2"
        />
        {/* Vertical E-field displacement lines */}
        {[512, 536, 560, 584, 608, 632, 656].map((x) => (
          <line
            key={x}
            x1={x}
            y1="86"
            x2={x}
            y2="174"
            stroke="#00E5FF"
            strokeWidth="1"
            strokeDasharray="3 4"
            strokeOpacity="0.85"
          />
        ))}
        <text
          x="482"
          y="218"
          fill="#00E5FF"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
        >
          J_d = ε₀εᵣ ∂E/∂t · −ΔL dB
        </text>
      </g>

      {/* STAGE 04: Autonomous IoT Telemetry Node */}
      <g
        style={zoneStyle(3, '#00E5FF')}
        onClick={() => onSelectStage(3)}
      >
        <rect
          x="716"
          y="24"
          width="228"
          height="214"
          fill="#0A0C10"
          fillOpacity="0.72"
          strokeWidth={activeStage === 3 ? 1.5 : 1}
        />
        <text
          x="728"
          y="46"
          fill="#00E5FF"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="600"
        >
          04 // AUTONOMOUS IoT RAIL
        </text>
        {/* Rectifier block */}
        <rect x="738" y="96" width="66" height="68" fill="#141820" stroke="#00E5FF" strokeWidth="1.2" />
        <text
          x="771"
          y="126"
          textAnchor="middle"
          fill="#F4F6F9"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9"
        >
          SYNC
        </text>
        <text
          x="771"
          y="140"
          textAnchor="middle"
          fill="#00E5FF"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9"
        >
          RECT
        </text>
        {/* Connector */}
        <line
          x1="804"
          y1="130"
          x2="842"
          y2="130"
          stroke="#00E5FF"
          strokeWidth="1.5"
          markerEnd="url(#ph-arr-c)"
        />
        {/* BLE Telemetry SoC */}
        <rect x="846" y="96" width="76" height="68" fill="#141820" stroke="#FF9F1C" strokeWidth="1.2" />
        <text
          x="884"
          y="124"
          textAnchor="middle"
          fill="#FF9F1C"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9.5"
        >
          BLE 5.3
        </text>
        <text
          x="884"
          y="140"
          textAnchor="middle"
          fill="#F4F6F9"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9"
        >
          ΔT · Δp · SPL
        </text>
        <text
          x="728"
          y="218"
          fill="#8E98A8"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
        >
          3.3 V RAIL · ZERO BATTERIES
        </text>
      </g>
    </svg>
  );
}

/** Orthographic EIA-310-D 19-Inch Rack CAD Drawing (Front Elevation, Plan View, Section A-A) */
function RackCadBlueprint({ profileId }: { profileId: BaffleProfileId }) {
  const p = BAFFLE_PROFILES[profileId];
  const W = 482.6;
  const OPEN = 450.85;
  const HOLE_SPAN = 465.1;
  const ax = (W - OPEN) / 2;
  const holeXLeft = (W - HOLE_SPAN) / 2;
  const holeXRight = W - holeXLeft;

  // Normalize display heights cleanly while preserving authentic mm dimension annotations
  const displayH = p.rackUnits === 1 ? 48 : p.rackUnits === 2 ? 88.9 : 132;
  const displayDepth = p.rackUnits === 1 ? 56 : p.rackUnits === 2 ? 80 : 108;
  const sectionScale = p.rackUnits === 4 ? 1.35 : p.rackUnits === 1 ? 2.4 : 1.85;
  const secW = displayDepth * sectionScale;
  const secH = displayH * sectionScale;

  const slotCount = p.rackUnits === 1 ? 4 : p.rackUnits === 2 ? 8 : 12;
  const slotPitch = (displayH - 12) / slotCount;
  const holeRows = p.rackUnits === 1 ? [0.22, 0.5, 0.78] : [0.14, 0.38, 0.62, 0.86];

  return (
    <svg
      viewBox="0 0 1000 500"
      className="h-auto w-full min-w-[740px]"
      role="img"
      aria-label={`EIA-310-D CAD drawing of Durer ${p.id} ${p.rackUnits}U 19-inch rack baffle`}
    >
      <defs>
        <marker
          id="cad-arr"
          viewBox="0 0 8 8"
          refX="4"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 1L8 4L0 7z" fill="#8E98A8" />
        </marker>
        <marker
          id="cad-arr-a"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 1L8 4L0 7z" fill="#FF9F1C" />
        </marker>
        <pattern
          id="cad-hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="5" stroke="#8E98A8" strokeWidth="0.7" strokeOpacity="0.65" />
        </pattern>
      </defs>

      {/* Outer CAD Sheet Frame */}
      <rect x="8" y="8" width="984" height="484" fill="none" stroke="#262C3A" strokeWidth="1" />

      {/* View Titles */}
      <text x="58" y="34" fill="#F4F6F9" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" letterSpacing="1.2">
        FRONT ELEVATION — {p.id} ({p.rackUnits}U)
      </text>
      <text x="58" y="268" fill="#F4F6F9" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" letterSpacing="1.2">
        PLAN VIEW — TOP ACOUSTIC ENTRY
      </text>
      <text x="642" y="34" fill="#F4F6F9" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" letterSpacing="1.2">
        SECTION A–A — ELECTRODE STACK
      </text>

      {/* ===== FRONT ELEVATION ===== */}
      <g transform="translate(58, 92)">
        <rect x="0" y="0" width={W} height={displayH} fill="#141820" stroke="#F4F6F9" strokeWidth="1.25" />

        {/* EIA-310-D Rack Rail Mounting Slots */}
        {holeRows.map((ratio, idx) => {
          const cy = displayH * ratio;
          return (
            <g key={idx}>
              <rect x={holeXLeft - 4.75} y={cy - 3.3} width="9.5" height="6.6" rx="1.5" fill="#0A0C10" stroke="#F4F6F9" strokeWidth="1" />
              <rect x={holeXRight - 4.75} y={cy - 3.3} width="9.5" height="6.6" rx="1.5" fill="#0A0C10" stroke="#F4F6F9" strokeWidth="1" />
            </g>
          );
        })}

        {/* Active Acoustic Aperture Frame */}
        <rect x={ax} y="3" width={OPEN} height={displayH - 6} fill="none" stroke="#00E5FF" strokeWidth="1" />

        {/* Micro-perforated Acoustic Slats */}
        {Array.from({ length: slotCount }).map((_, i) => (
          <rect
            key={i}
            x={ax + 12}
            y={7 + i * slotPitch}
            width={OPEN - 24}
            height={Math.max(3, slotPitch * 0.45)}
            rx="1.5"
            fill="#00E5FF"
            fillOpacity="0.12"
            stroke="#00E5FF"
            strokeWidth="0.9"
          />
        ))}

        {/* Centerline */}
        <line x1={W / 2} y1="-10" x2={W / 2} y2={displayH + 10} stroke="#8E98A8" strokeWidth="0.75" strokeDasharray="5 3" />

        {/* Top Width Dimension: 482.60 mm */}
        <line x1="0" y1="-2" x2="0" y2="-38" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1={W} y1="-2" x2={W} y2="-38" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="0" y1="-32" x2={W} y2="-32" stroke="#8E98A8" strokeWidth="0.75" markerStart="url(#cad-arr)" markerEnd="url(#cad-arr)" />
        <text x={W / 2} y="-37" textAnchor="middle" fill="#8E98A8" fontFamily="JetBrains Mono, monospace" fontSize="10">
          482.60 (19.00 IN)
        </text>

        {/* Aperture Width Dimension: 450.85 mm */}
        <line x1={ax} y1="2" x2={ax} y2="-18" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1={ax + OPEN} y1="2" x2={ax + OPEN} y2="-18" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1={ax} y1="-13" x2={ax + OPEN} y2="-13" stroke="#00E5FF" strokeWidth="0.75" markerStart="url(#cad-arr)" markerEnd="url(#cad-arr)" />
        <text x={W / 2} y="-17" textAnchor="middle" fill="#00E5FF" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          450.85 ACTIVE APERTURE
        </text>

        {/* Bottom Rail Pitch Dimension: 465.10 mm */}
        <line x1={holeXLeft} y1={displayH + 2} x2={holeXLeft} y2={displayH + 26} stroke="#8E98A8" strokeWidth="0.75" />
        <line x1={holeXRight} y1={displayH + 2} x2={holeXRight} y2={displayH + 26} stroke="#8E98A8" strokeWidth="0.75" />
        <line x1={holeXLeft} y1={displayH + 21} x2={holeXRight} y2={displayH + 21} stroke="#8E98A8" strokeWidth="0.75" markerStart="url(#cad-arr)" markerEnd="url(#cad-arr)" />
        <text x={W / 2} y={displayH + 17} textAnchor="middle" fill="#8E98A8" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          465.10 RAIL HOLE PITCH
        </text>

        {/* Left Vertical Height Dimension */}
        <line x1="-2" y1="0" x2="-30" y2="0" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="-2" y1={displayH} x2="-30" y2={displayH} stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="-24" y1="0" x2="-24" y2={displayH} stroke="#8E98A8" strokeWidth="0.75" markerStart="url(#cad-arr)" markerEnd="url(#cad-arr)" />
        <text
          transform={`translate(-31 ${displayH / 2}) rotate(-90)`}
          textAnchor="middle"
          fill="#FF9F1C"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
        >
          {p.heightMm.toFixed(2)} ({p.rackUnits}U)
        </text>
      </g>

      {/* ===== PLAN VIEW ===== */}
      <g transform="translate(58, 326)">
        <rect x="0" y="0" width={W} height={displayDepth} fill="#141820" stroke="#F4F6F9" strokeWidth="1.25" />
        {/* Micro-perforated entry bezel */}
        <rect x={ax} y="0" width={OPEN} height="5" fill="#FF9F1C" fillOpacity="0.2" stroke="#FF9F1C" strokeWidth="1.1" />
        {/* Viscous damping plenum */}
        <rect x={ax} y="10" width={OPEN} height="9" fill="url(#cad-hatch)" stroke="none" />
        {/* Electrode cells */}
        {Array.from({ length: p.electrodeCells }).map((_, i) => {
          const cw = (OPEN - 12) / p.electrodeCells;
          return (
            <rect
              key={i}
              x={ax + 6 + i * cw + 2}
              y="24"
              width={cw - 4}
              height={Math.max(18, displayDepth - 36)}
              fill="#00E5FF"
              fillOpacity="0.1"
              stroke="#00E5FF"
              strokeWidth="0.9"
            />
          );
        })}

        {/* Airflow / Acoustic arrows */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = ax + (OPEN * (i + 0.5)) / 6;
          return (
            <line
              key={i}
              x1={x}
              y1="-28"
              x2={x}
              y2="-4"
              stroke="#FF9F1C"
              strokeWidth="1.2"
              markerEnd="url(#cad-arr-a)"
            />
          );
        })}
        <text x={ax} y="-34" fill="#FF9F1C" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          INCIDENT SERVER-FAN ACOUSTIC / AIRFLOW FIELD
        </text>
        <text x={ax + OPEN} y={displayDepth + 18} textAnchor="end" fill="#00E5FF" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          {p.electrodeCells}× DISPLACEMENT-CURRENT ELECTRODE CELLS
        </text>

        {/* Left Depth Dimension */}
        <line x1="-2" y1="0" x2="-30" y2="0" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="-2" y1={displayDepth} x2="-30" y2={displayDepth} stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="-24" y1="0" x2="-24" y2={displayDepth} stroke="#8E98A8" strokeWidth="0.75" markerStart="url(#cad-arr)" markerEnd="url(#cad-arr)" />
        <text
          transform={`translate(-31 ${displayDepth / 2}) rotate(-90)`}
          textAnchor="middle"
          fill="#8E98A8"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
        >
          {p.depthMm}.00 MM
        </text>
      </g>

      {/* ===== SECTION A-A ===== */}
      <g transform="translate(642, 86)">
        <rect x="0" y="0" width={secW} height={secH} fill="#141820" stroke="#F4F6F9" strokeWidth="1.25" />
        {/* Perforated plate */}
        <line x1="12" y1="0" x2="12" y2={secH} stroke="#FF9F1C" strokeWidth="2.2" strokeDasharray="6 4" />
        {/* Viscous shear zone */}
        <rect x="12" y="10" width={secW * 0.4} height={secH - 20} fill="url(#cad-hatch)" stroke="#8E98A8" strokeWidth="0.75" />
        {/* Electrode stack */}
        <rect x={secW * 0.56} y="10" width="5" height={secH - 20} fill="#00E5FF" fillOpacity="0.25" stroke="#00E5FF" strokeWidth="1" />
        <rect x={secW * 0.56 + 13} y="10" width="5" height={secH - 20} fill="#00E5FF" fillOpacity="0.25" stroke="#00E5FF" strokeWidth="1" />
        <rect x={secW * 0.56 + 5} y="10" width="8" height={secH - 20} fill="url(#cad-hatch)" stroke="#00E5FF" strokeWidth="0.75" />
        {/* Telemetry PCB */}
        <rect x={secW * 0.77} y={secH - 52} width="24" height="38" fill="#0A0C10" stroke="#FF9F1C" strokeWidth="1.1" />
        <line x1={secW * 0.56 + 18} y1={secH - 33} x2={secW * 0.77} y2={secH - 33} stroke="#00E5FF" strokeWidth="1" />

        {/* Top Depth Callout */}
        <line x1="0" y1="-14" x2={secW} y2="-14" stroke="#8E98A8" strokeWidth="0.75" markerStart="url(#cad-arr)" markerEnd="url(#cad-arr)" />
        <text x={secW / 2} y="-20" textAnchor="middle" fill="#8E98A8" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          DEPTH {p.depthMm}.00 MM
        </text>

        {/* Legend callouts beneath Section A-A */}
        <g transform={`translate(0, ${secH + 22})`} fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          <text x="0" y="0" fill="#FF9F1C">
            1 · MICRO-PERFORATED ACOUSTIC ENTRY
          </text>
          <text x="0" y="16" fill="#FF9F1C">
            2 · LAMINAR VISCOUS SHEAR PLENUM (δ_ν)
          </text>
          <text x="0" y="32" fill="#00E5FF">
            3 · ELECTRET + ELECTRODE STACK (J_d)
          </text>
          <text x="0" y="48" fill="#8E98A8">
            4 · BLE 5.3 TELEMETRY PCB (3.3 V RAIL)
          </text>
        </g>
      </g>

      {/* ===== CAD TITLE BLOCK ===== */}
      <g transform="translate(592, 390)">
        <rect x="0" y="0" width="392" height="94" fill="#0A0C10" stroke="#8E98A8" strokeWidth="0.9" />
        <line x1="0" y1="32" x2="392" y2="32" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="0" y1="64" x2="392" y2="64" stroke="#8E98A8" strokeWidth="0.75" />
        <line x1="196" y1="32" x2="196" y2="94" stroke="#8E98A8" strokeWidth="0.75" />

        <text x="12" y="21" fill="#F4F6F9" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" letterSpacing="1">
          DURER SYSTEMS, INC.
        </text>
        <text x="380" y="21" textAnchor="end" fill="#00E5FF" fontFamily="JetBrains Mono, monospace" fontSize="10">
          {p.id} · {p.rackUnits}U RACK BAFFLE
        </text>
        <text x="12" y="52" fill="#8E98A8" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          DWG DS-BF-{p.rackUnits}U-001
        </text>
        <text x="208" y="52" fill="#8E98A8" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          REV 2.4 · SHEET 1/1
        </text>
        <text x="12" y="83" fill="#8E98A8" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          UNITS: MM · EIA-310-D
        </text>
        <text x="208" y="83" fill="#FF9F1C" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
          PRELIMINARY CAD SPEC
        </text>
      </g>
    </svg>
  );
}
