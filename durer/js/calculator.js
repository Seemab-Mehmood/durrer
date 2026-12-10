/**
 * DURER — Rack calculator UI. Depends on DurerModel (js/model.js).
 */
(function () {
  'use strict';
  const M = window.DurerModel;
  const $ = (id) => document.getElementById(id);
  const el = {
    noise: $('in-noise'), racks: $('in-racks'), pue: $('in-pue'),
    noiseVal: $('noiseVal'), racksVal: $('racksVal'), pueVal: $('pueVal'),
    atten: $('out-atten'), bar: $('out-bar'), before: $('out-before'), after: $('out-after'),
    pRack: $('out-power-rack'), pTotal: $('out-power-total'), nodes: $('out-nodes'),
    pueD: $('out-pue-delta'), pueB: $('out-pue-before'), pueA: $('out-pue-after'),
    cut: $('out-cut'), mwh: $('out-mwh'), it: $('out-it'), status: $('out-status'),
    spec: $('cv-spectrum'), scope: $('cv-scope')
  };
  if (!el.noise) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MINUS = '\u2212';
  const C = { cyan: '#00E5FF', amber: '#FF9F1C', hair: '#262C3A', slate: '#8E98A8', white: '#F4F6F9' };

  const profile = () => document.querySelector('input[name="profile"]:checked').value;
  const read = () => ({ noiseDb: +el.noise.value, racks: +el.racks.value, profile: profile(), pue0: +el.pue.value });

  const fmtPower = (w) => {
    if (w >= 1) return w.toFixed(2) + ' W';
    if (w >= 1e-3) return (w * 1e3).toFixed(w >= 0.1 ? 0 : 2) + ' mW';
    if (w >= 1e-6) return (w * 1e6).toFixed(w >= 1e-4 ? 0 : 1) + ' µW';
    return (w * 1e9).toFixed(0) + ' nW';
  };
  const signed = (v, d) => (v < 0 ? MINUS : v > 0 ? '+' : '') + Math.abs(v).toFixed(d);

  // ---------- state: targets & tweened display values ----------
  let res = M.compute(read());
  const cur = {};
  const keys = ['deltaDb', 'aisleBefore', 'aisleAfter', 'harvestPerRackW', 'harvestTotalW', 'nodesPerRack', 'pueDelta', 'pue0', 'pue1', 'acousticPowerCutPct', 'annualMwh', 'itLoadMw'];
  keys.forEach((k) => (cur[k] = res[k]));
  cur.bands = res.before.slice(); cur.after = res.after.slice();

  function paintText(r) {
    el.atten.textContent = MINUS + r.deltaDb.toFixed(1);
    el.bar.style.width = Math.min(100, (r.deltaDb / 20) * 100) + '%';
    el.before.textContent = r.aisleBefore.toFixed(1);
    el.after.textContent = r.aisleAfter.toFixed(1);
    el.pRack.textContent = fmtPower(r.harvestPerRackW);
    el.pTotal.textContent = fmtPower(r.harvestTotalW);
    el.nodes.textContent = r.nodesPerRack < 10 ? r.nodesPerRack.toFixed(1) : Math.round(r.nodesPerRack);
    el.pueD.textContent = signed(r.pueDelta, 4);
    el.pueD.className = 'readout__v mono ' + (r.pueDelta <= 0 ? 'accent-cyan' : 'accent-amber');
    el.pueB.textContent = r.pue0.toFixed(3);
    el.pueA.textContent = r.pue1.toFixed(3);
    el.cut.textContent = r.acousticPowerCutPct.toFixed(1);
    const mwh = r.annualMwh;
    const mr = Math.round(mwh);
    el.mwh.textContent = (mr < 0 ? MINUS : '') + Math.abs(mr).toLocaleString('en-US');
    el.it.textContent = r.itLoadMw.toFixed(r.itLoadMw < 10 ? 2 : 1);
  }

  function paintStatus(r) {
    const A = M.ASSUMPTIONS;
    const t = (cls, s) => `<span class="${cls}"><b>${s}</b></span>`;
    const pre = r.aboveThresholdBefore ? t('warn', `ABOVE ${A.hearingThresholdDb} dB`) : t('ok', `BELOW ${A.hearingThresholdDb} dB`);
    const post = r.aboveThresholdAfter ? t('warn', `ABOVE ${A.hearingThresholdDb} dB`) : t('ok', `BELOW ${A.hearingThresholdDb} dB`);
    el.status.innerHTML =
      `<span>AISLE BEFORE: ${pre}</span><span>AFTER ${r.profile.id}: ${post}</span>` +
      `<span>PUE: airside ${MINUS}${r.pueBenefit.toFixed(4)} · fan Δp +${r.puePenalty.toFixed(4)}</span>`;
  }

  function onInput() {
    el.noiseVal.textContent = el.noise.value + ' dB';
    el.racksVal.textContent = (+el.racks.value).toLocaleString('en-US');
    el.pueVal.textContent = (+el.pue.value).toFixed(2);
    res = M.compute(read());
    paintStatus(res);
    if (reduce) { keys.forEach((k) => (cur[k] = res[k])); cur.bands = res.before.slice(); cur.after = res.after.slice(); paintText(cur); render(0.8); }
    else kick();
  }
  [el.noise, el.racks, el.pue].forEach((n) => n.addEventListener('input', onInput));
  document.querySelectorAll('input[name="profile"]').forEach((n) => n.addEventListener('change', onInput));

  // ---------- canvases ----------
  function setup(cv) {
    const r = cv.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w: r.width, h: r.height };
  }
  let S1, S2;
  function resize() { S1 = setup(el.spec); S2 = setup(el.scope); render(performance.now() / 1000); }
  new ResizeObserver(resize).observe(el.spec);

  function drawSpectrum() {
    const { c, w, h } = S1; c.clearRect(0, 0, w, h);
    const pad = { l: 34, r: 8, t: 8, b: 22 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const lo = 30, hi = 110, y = (v) => pad.t + ph * (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo));
    c.font = '500 10px "JetBrains Mono", monospace'; c.lineWidth = 1;
    for (let v = lo; v <= hi; v += 20) {
      c.strokeStyle = C.hair; c.beginPath(); c.moveTo(pad.l, Math.round(y(v)) + .5); c.lineTo(w - pad.r, Math.round(y(v)) + .5); c.stroke();
      c.fillStyle = C.slate; c.textAlign = 'right'; c.fillText(v, pad.l - 6, y(v) + 3);
    }
    const th = M.ASSUMPTIONS.hearingThresholdDb;
    c.strokeStyle = 'rgba(255,159,28,.6)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(pad.l, y(th) + .5); c.lineTo(w - pad.r, y(th) + .5); c.stroke(); c.setLineDash([]);
    c.fillStyle = C.amber; c.textAlign = 'right'; c.fillText(th + ' dB', w - pad.r, y(th) - 4);
    const n = M.BANDS.length, gw = pw / n, bw = Math.min(18, gw * 0.3);
    M.BANDS.forEach((f, i) => {
      const cx = pad.l + gw * (i + .5);
      const b = cur.bands[i], a = cur.after[i];
      c.fillStyle = 'rgba(255,159,28,.28)'; c.strokeStyle = C.amber;
      c.fillRect(cx - bw - 1, y(b), bw, y(lo) - y(b)); c.strokeRect(cx - bw - .5, y(b) + .5, bw - 1, y(lo) - y(b) - 1);
      c.fillStyle = 'rgba(0,229,255,.35)'; c.strokeStyle = C.cyan;
      c.fillRect(cx + 1, y(a), bw, y(lo) - y(a)); c.strokeRect(cx + 1.5, y(a) + .5, bw - 1, y(lo) - y(a) - 1);
      c.fillStyle = C.slate; c.textAlign = 'center'; c.fillText(f >= 1000 ? f / 1000 + 'k' : f, cx, h - 7);
    });
  }

  function drawScope(t) {
    const { c, w, h } = S2; c.clearRect(0, 0, w, h);
    c.lineWidth = 1;
    for (let x = 0; x <= w; x += 32) { c.strokeStyle = x % 128 === 0 ? 'rgba(38,44,58,1)' : 'rgba(38,44,58,.5)'; c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, h); c.stroke(); }
    for (let y = 0; y <= h; y += 22) { c.strokeStyle = 'rgba(38,44,58,.5)'; c.beginPath(); c.moveTo(0, y + .5); c.lineTo(w, y + .5); c.stroke(); }
    const L = res.input.noiseDb;
    const aIn = 0.25 + 0.75 * (L - 75) / 30;
    const aOut = aIn * Math.pow(10, -cur.deltaDb / 20);
    const uw = Math.max(1, cur.harvestPerRackW * 1e6);
    const aJ = Math.min(1, Math.max(0.08, (Math.log10(uw) + 0.5) / 3.8));
    const laneA = h * 0.30, laneJ = h * 0.76, half = h * 0.2;
    const wave = (x, ph) => { const s = x * 0.045 - t * 5 + ph; return Math.sin(s) + 0.35 * Math.sin(2.7 * s + 1) + 0.12 * Math.sin(7.3 * s); };
    const trace = (lane, amp, col, ph, lw, dash, fn) => {
      c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(dash || []); c.beginPath();
      for (let x = 0; x <= w; x += 2) { const y = lane - half * amp * (fn ? fn(x, ph) : wave(x, ph)) / 1.45; x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); c.setLineDash([]);
    };
    c.strokeStyle = 'rgba(142,152,168,.35)'; [laneA, laneJ].forEach((y) => { c.beginPath(); c.moveTo(0, y + .5); c.lineTo(w, y + .5); c.stroke(); });
    trace(laneA, aIn, C.amber, 0, 1.5);
    trace(laneA, aOut, C.white, 0, 1.5, [4, 3]);
    trace(laneJ, aJ, C.cyan, Math.PI / 2, 1.5, null, (x, ph) => Math.sin(x * 0.045 - t * 5 + ph) * 1.0 + 0.25 * Math.sin(3 * (x * 0.045 - t * 5 + ph)));
    c.font = '500 10px "JetBrains Mono", monospace'; c.textAlign = 'left';
    const prms = (db) => 20e-6 * Math.pow(10, db / 20);
    c.fillStyle = C.amber; c.fillText(`p_in ${prms(L).toFixed(2)} Pa`, 8, 14);
    c.fillStyle = C.white; c.fillText(`p_out ${prms(L - cur.deltaDb).toFixed(2)} Pa`, 110, 14);
    c.fillStyle = C.cyan; c.fillText(`I_h ${fmtPower(cur.harvestPerRackW)} / rack (log scale)`, 8, h - 8);
  }

  function render(t) { if (!S1) return; drawSpectrum(); drawScope(t); }

  // ---------- animation loop (tween toward target; scope scrolls while visible) ----------
  let raf = 0, running = false, visible = true, settleUntil = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  function step(now) {
    raf = 0;
    if (!running) return;
    let moving = false;
    keys.forEach((k) => { const d = res[k] - cur[k]; if (Math.abs(d) > Math.abs(res[k]) * 1e-4 + 1e-9) { cur[k] = lerp(cur[k], res[k], 0.2); moving = true; } else cur[k] = res[k]; });
    cur.bands = cur.bands.map((v, i) => { const d = res.before[i] - v; if (Math.abs(d) > 0.01) { moving = true; return lerp(v, res.before[i], 0.2); } return res.before[i]; });
    cur.after = cur.after.map((v, i) => { const d = res.after[i] - v; if (Math.abs(d) > 0.01) { moving = true; return lerp(v, res.after[i], 0.2); } return res.after[i]; });
    paintText(cur);
    render(now / 1000);
    raf = requestAnimationFrame(step);
  }
  function kick() { if (!running) return; if (!raf) raf = requestAnimationFrame(step); }
  function start() { if (reduce || running || !visible || document.hidden) return; running = true; kick(); }
  function stop() { running = false; cancelAnimationFrame(raf); raf = 0; }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe($('simulator'));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  // ---------- spec table (fixed reference scenario: 90 dB, 100 racks) ----------
  Object.keys(M.PROFILES).forEach((id) => {
    const r = M.compute({ noiseDb: 90, racks: 100, profile: id, pue0: 1.3 });
    const a = document.querySelector(`[data-spec="${id}:atten"]`), h = document.querySelector(`[data-spec="${id}:harv"]`);
    if (a) a.textContent = MINUS + r.deltaDb.toFixed(1) + ' dB';
    if (h) h.textContent = fmtPower(r.harvestPerRackW);
  });

  // ---------- init ----------
  onInput();
  paintText(cur);
  resize();
  start();
})();
