/**
 * DURER — rack telemetry model (pure functions, no DOM).
 *
 * IMPORTANT: this is an ILLUSTRATIVE engineering model used by the product
 * showcase. Coefficients are placeholders chosen to be physically plausible,
 * not measured data. All assumptions are exported in DurerModel.ASSUMPTIONS and
 * surfaced in the UI.
 */
(function (root) {
  'use strict';

  // Octave bands (Hz), typical axial-fan spectral tilt (dB rel. broadband), and
  // frequency weighting of baffle attenuation (viscous boundary-layer dissipation
  // grows with frequency, so mid/high bands are damped more than low bands).
  const BANDS = [125, 250, 500, 1000, 2000, 4000, 8000];
  const SHAPE = [0, -1, -3, -6, -9, -13, -18];
  const WEIGHT = [0.55, 0.7, 0.9, 1.0, 1.1, 1.2, 1.25];

  const PROFILES = {
    'D-1': { id: 'D-1', label: 'D-1 · 1U',  units: 1, depthMm: 45,  massKg: 1.1, baseDb: 14, dpPa: 4,  eta: 0.040 },
    'D-2': { id: 'D-2', label: 'D-2 · 2U',  units: 2, depthMm: 80,  massKg: 2.3, baseDb: 21, dpPa: 8,  eta: 0.060 },
    'D-4': { id: 'D-4', label: 'D-4 · 4U',  units: 4, depthMm: 140, massKg: 4.6, baseDb: 32, dpPa: 15, eta: 0.085 }
  };

  const ASSUMPTIONS = {
    apertureM2PerRack: 0.84,       // 42U x 44.45 mm x 450.85 mm active aperture
    itKwPerRack: 40,               // AI training rack
    airflowM3sPerRack: 2.76,       // 40 kW at dT = 12 K
    fanEfficiency: 0.60,
    airsideShareOfOverhead: 0.35,  // share of (PUE-1) attributable to air movement
    savingPerRecoveredDb: 0.006,   // fraction of airside overhead recovered per dB above threshold
    hearingThresholdDb: 85,        // hearing-protection reference level
    nodeBudgetW: 35e-6,            // average draw of one duty-cycled IoT telemetry node
    hoursPerYear: 8760,
    refIntensityWm2: 1e-12
  };

  const sumDb = (arr) => 10 * Math.log10(arr.reduce((s, v) => s + Math.pow(10, v / 10), 0));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function bandLevels(noiseDb) {
    const off = -sumDb(SHAPE);              // so energetic sum of bands == noiseDb
    return SHAPE.map((s) => noiseDb + s + off);
  }

  /** Aisle SPL incl. reverberant build-up from N racks (saturating, not 10log N). */
  function aisleOffsetDb(racks) {
    return 10 * Math.log10(1 + 0.25 * Math.sqrt(racks));
  }

  function compute(input) {
    const A = ASSUMPTIONS;
    const noiseDb = clamp(+input.noiseDb, 75, 105);
    const racks = Math.max(1, Math.round(+input.racks));
    const p = PROFILES[input.profile] || PROFILES['D-2'];
    const pue0 = clamp(+input.pue0, 1.05, 2.0);

    // ---- Acoustics ----
    const levelFactor = 0.6 + 0.4 * (noiseDb - 75) / 30;   // nonlinear damping improves with SPL
    const before = bandLevels(noiseDb);
    const attenBands = WEIGHT.map((w) => p.baseDb * levelFactor * w);
    const after = before.map((l, i) => l - attenBands[i]);
    const deltaDb = sumDb(before) - sumDb(after);          // effective broadband attenuation
    const aisleOff = aisleOffsetDb(racks);
    const aisleBefore = noiseDb + aisleOff;
    const aisleAfter = aisleBefore - deltaDb;
    const acousticPowerCutPct = (1 - Math.pow(10, -deltaDb / 10)) * 100;

    // ---- Harvesting (incident intensity -> absorbed -> displacement-current conversion) ----
    const intensity = A.refIntensityWm2 * Math.pow(10, noiseDb / 10);  // W/m^2
    const incidentW = intensity * A.apertureM2PerRack;
    const absorbedW = incidentW * (1 - Math.pow(10, -deltaDb / 10));
    const harvestPerRackW = absorbedW * p.eta;
    const harvestTotalW = harvestPerRackW * racks;
    const nodesPerRack = harvestPerRackW / A.nodeBudgetW;

    // ---- PUE ----
    const overhead = pue0 - 1;
    const airOverhead = overhead * A.airsideShareOfOverhead;
    const recoveredDb = clamp(aisleBefore - A.hearingThresholdDb, 0, deltaDb);
    const benefit = airOverhead * A.savingPerRecoveredDb * recoveredDb;
    const penaltyW = A.airflowM3sPerRack * p.dpPa / A.fanEfficiency;      // fan power for added dP
    const penalty = penaltyW / (A.itKwPerRack * 1000);
    const credit = harvestPerRackW / (A.itKwPerRack * 1000);
    const pue1 = pue0 - benefit + penalty - credit;
    const itLoadMw = racks * A.itKwPerRack / 1000;
    const annualMwh = (pue0 - pue1) * itLoadMw * A.hoursPerYear;

    return {
      input: { noiseDb, racks, profile: p.id, pue0 },
      profile: p,
      bands: BANDS, before, after, attenBands,
      deltaDb, aisleBefore, aisleAfter, acousticPowerCutPct,
      aboveThresholdBefore: aisleBefore > A.hearingThresholdDb,
      aboveThresholdAfter: aisleAfter > A.hearingThresholdDb,
      intensity, incidentW, absorbedW, harvestPerRackW, harvestTotalW, nodesPerRack,
      pue0, pue1, pueDelta: pue1 - pue0, pueBenefit: benefit, puePenalty: penalty,
      itLoadMw, annualMwh
    };
  }

  const api = { BANDS, PROFILES, ASSUMPTIONS, compute, bandLevels };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurerModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
