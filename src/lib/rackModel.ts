/**
 * Durer Systems, Inc. — Rack Acoustic Damping & Displacement-Current Model
 * Pure, deterministic TypeScript engineering simulation (illustrative pre-production parameters).
 */

export type BaffleProfileId = 'D-1' | 'D-2' | 'D-4';

export interface BaffleProfile {
  id: BaffleProfileId;
  label: string;
  rackUnits: number;
  heightMm: number;
  depthMm: number;
  massKg: number;
  baseDb: number;
  dpPa: number;
  eta: number; // acoustic-to-electrical conversion efficiency in boundary layer
  electrodeCells: number;
  slotRows: number;
  summary: string;
}

export interface RackModelInput {
  noiseDb: number; // 75 - 105 dB
  racks: number; // 1 - 2000
  profile: BaffleProfileId;
  pue0: number; // 1.05 - 1.80
}

export interface RackModelOutput {
  input: RackModelInput;
  profile: BaffleProfile;
  bandsHz: readonly number[];
  beforeBands: number[];
  afterBands: number[];
  attenBands: number[];
  deltaDb: number;
  aisleBefore: number;
  aisleAfter: number;
  acousticPowerCutPct: number;
  aboveThresholdBefore: boolean;
  aboveThresholdAfter: boolean;
  intensityWm2: number;
  incidentWPerRack: number;
  absorbedWPerRack: number;
  harvestPerRackW: number;
  harvestTotalW: number;
  nodesPerRack: number;
  totalNodes: number;
  displacementCurrentNaCm2: number;
  pue0: number;
  pue1: number;
  pueDelta: number;
  pueBenefit: number;
  puePenalty: number;
  itLoadMw: number;
  annualMwh: number;
}

export const OCTAVE_BANDS_HZ = [125, 250, 500, 1000, 2000, 4000, 8000] as const;
const FAN_SPECTRAL_TILT = [0, -1, -3, -6, -9, -13, -18];
const BAFFLE_FREQ_WEIGHT = [0.55, 0.7, 0.9, 1.0, 1.1, 1.2, 1.25];

export const BAFFLE_PROFILES: Record<BaffleProfileId, BaffleProfile> = {
  'D-1': {
    id: 'D-1',
    label: 'D-1 · 1U Slim',
    rackUnits: 1,
    heightMm: 44.45,
    depthMm: 45,
    massKg: 1.1,
    baseDb: 14,
    dpPa: 4,
    eta: 0.04,
    electrodeCells: 12,
    slotRows: 4,
    summary: 'Ultra-low backpressure 1U module for high-density top-of-rack and edge clusters.',
  },
  'D-2': {
    id: 'D-2',
    label: 'D-2 · 2U Standard',
    rackUnits: 2,
    heightMm: 88.9,
    depthMm: 80,
    massKg: 2.3,
    baseDb: 21,
    dpPa: 8,
    eta: 0.06,
    electrodeCells: 12,
    slotRows: 9,
    summary: 'Flagship 2U EIA-310-D exhaust baffle balancing deep attenuation with continuous IoT power.',
  },
  'D-4': {
    id: 'D-4',
    label: 'D-4 · 4U Deep',
    rackUnits: 4,
    heightMm: 177.8,
    depthMm: 140,
    massKg: 4.6,
    baseDb: 32,
    dpPa: 15,
    eta: 0.085,
    electrodeCells: 16,
    slotRows: 16,
    summary: 'Maximum broadband damping for >100 dB AI training pods and acoustic-sensitive colocation.',
  },
};

export const MODEL_ASSUMPTIONS = {
  apertureM2PerRack: 0.84, // Active acoustic aperture area per 42U rack
  itKwPerRack: 40, // Hyperscale AI training rack IT power
  airflowM3sPerRack: 2.76, // Volumetric airflow at dT = 12 K
  fanEfficiency: 0.6,
  airsideShareOfOverhead: 0.35, // Fraction of (PUE - 1) from air movement
  savingPerRecoveredDb: 0.006, // Fractional airside recovery per dB above threshold
  hearingThresholdDb: 85, // OSHA action level reference
  nodeBudgetW: 35e-6, // 35 uW duty-cycled BLE 5.3 / Thread telemetry node
  hoursPerYear: 8760,
  refIntensityWm2: 1e-12,
  viscousBoundaryMmAt1kHz: 0.069, // sqrt(2 * 1.5e-5 / (2*pi*1000)) * 1000
} as const;

function sumDb(levels: number[]): number {
  const total = levels.reduce((acc, db) => acc + Math.pow(10, db / 10), 0);
  return 10 * Math.log10(Math.max(total, 1e-12));
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export function bandLevels(noiseDb: number): number[] {
  const offset = -sumDb(FAN_SPECTRAL_TILT);
  return FAN_SPECTRAL_TILT.map((tilt) => noiseDb + tilt + offset);
}

function aisleReverbOffsetDb(racks: number): number {
  return 10 * Math.log10(1 + 0.25 * Math.sqrt(racks));
}

export function computeRackTelemetry(input: RackModelInput): RackModelOutput {
  const A = MODEL_ASSUMPTIONS;
  const noiseDb = clamp(input.noiseDb, 75, 105);
  const racks = Math.max(1, Math.min(2000, Math.round(input.racks)));
  const profile = BAFFLE_PROFILES[input.profile] ?? BAFFLE_PROFILES['D-2'];
  const pue0 = clamp(input.pue0, 1.05, 1.8);

  // 1. Broadband & octave-band acoustic attenuation
  const levelFactor = 0.6 + (0.4 * (noiseDb - 75)) / 30;
  const beforeBands = bandLevels(noiseDb);
  const attenBands = BAFFLE_FREQ_WEIGHT.map((w) => profile.baseDb * levelFactor * w);
  const afterBands = beforeBands.map((lvl, idx) => lvl - attenBands[idx]);
  const deltaDb = sumDb(beforeBands) - sumDb(afterBands);

  const aisleOffset = aisleReverbOffsetDb(racks);
  const aisleBefore = noiseDb + aisleOffset;
  const aisleAfter = aisleBefore - deltaDb;
  const acousticPowerCutPct = (1 - Math.pow(10, -deltaDb / 10)) * 100;

  // 2. Boundary-layer displacement-current harvesting
  const intensityWm2 = A.refIntensityWm2 * Math.pow(10, noiseDb / 10);
  const incidentWPerRack = intensityWm2 * A.apertureM2PerRack;
  const absorbedWPerRack = incidentWPerRack * (1 - Math.pow(10, -deltaDb / 10));
  const harvestPerRackW = absorbedWPerRack * profile.eta;
  const harvestTotalW = harvestPerRackW * racks;
  const nodesPerRack = harvestPerRackW / A.nodeBudgetW;
  const totalNodes = Math.floor(nodesPerRack * racks);

  // Representative RMS displacement-current density across electrode stack (nA/cm^2)
  const rmsPressurePa = 20e-6 * Math.pow(10, noiseDb / 20);
  const displacementCurrentNaCm2 = rmsPressurePa * (profile.eta / 0.06) * 2.15;

  // 3. Data center PUE impact
  const overhead = pue0 - 1;
  const airOverhead = overhead * A.airsideShareOfOverhead;
  const recoveredDb = clamp(aisleBefore - A.hearingThresholdDb, 0, deltaDb);
  const pueBenefit = airOverhead * A.savingPerRecoveredDb * recoveredDb;
  const fanPenaltyW = (A.airflowM3sPerRack * profile.dpPa) / A.fanEfficiency;
  const puePenalty = fanPenaltyW / (A.itKwPerRack * 1000);
  const harvestCredit = harvestPerRackW / (A.itKwPerRack * 1000);

  const pue1 = pue0 - pueBenefit + puePenalty - harvestCredit;
  const pueDelta = pue1 - pue0;
  const itLoadMw = (racks * A.itKwPerRack) / 1000;
  const annualMwh = (pue0 - pue1) * itLoadMw * A.hoursPerYear;

  return {
    input: { noiseDb, racks, profile: profile.id, pue0 },
    profile,
    bandsHz: OCTAVE_BANDS_HZ,
    beforeBands,
    afterBands,
    attenBands,
    deltaDb,
    aisleBefore,
    aisleAfter,
    acousticPowerCutPct,
    aboveThresholdBefore: aisleBefore > A.hearingThresholdDb,
    aboveThresholdAfter: aisleAfter > A.hearingThresholdDb,
    intensityWm2,
    incidentWPerRack,
    absorbedWPerRack,
    harvestPerRackW,
    harvestTotalW,
    nodesPerRack,
    totalNodes,
    displacementCurrentNaCm2,
    pue0,
    pue1,
    pueDelta,
    pueBenefit,
    puePenalty,
    itLoadMw,
    annualMwh,
  };
}

export function formatPower(watts: number): string {
  if (watts >= 1) return `${watts.toFixed(2)} W`;
  if (watts >= 1e-3) return `${(watts * 1e3).toFixed(watts >= 0.1 ? 1 : 2)} mW`;
  if (watts >= 1e-6) return `${(watts * 1e6).toFixed(watts >= 1e-4 ? 0 : 1)} µW`;
  return `${(watts * 1e9).toFixed(0)} nW`;
}

export function formatSigned(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(decimals));
  if (Object.is(rounded, -0) || rounded === 0) return `0.${'0'.repeat(decimals)}`;
  return `${rounded < 0 ? '−' : '+'}${Math.abs(rounded).toFixed(decimals)}`;
}
