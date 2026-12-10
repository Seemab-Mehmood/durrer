/**
 * DURER — hero visualization.
 * Longitudinal acoustic wave (amber) -> viscous boundary layer between electrode
 * plates (cyan field) -> displacement-current pulses on a trace -> telemetry node.
 * Illustrative animation; respects prefers-reduced-motion and pauses off-screen.
 */
(function () {
  'use strict';
  const cv = document.getElementById('hero-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { cyan: '#00E5FF', amber: '#FF9F1C', hair: '#262C3A', slate: '#8E98A8', white: '#F4F6F9' };
  const hud = {
    spl: document.querySelector('[data-hud="spl"]'),
    jd: document.querySelector('[data-hud="jd"]'),
    node: document.querySelector('[data-hud="node"]')
  };

  let W = 0, H = 0, running = false, raf = 0, visible = true, lastHud = 0;
  const T0 = performance.now();

  function resize() {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce) draw(0.9);
  }

  const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const narrow = W < 860;
    const cy = narrow ? H * 0.28 : H * 0.46;
    const xs = narrow ? W * 0.04 : W * 0.36;
    const xb0 = narrow ? W * 0.40 : W * 0.585;
    const xb1 = narrow ? W * 0.62 : W * 0.705;
    const xn = narrow ? W * 0.94 : W * 0.935;
    const amp = Math.min(64, H * 0.11);
    const plate = Math.min(86, H * 0.15);
    const k = 0.045, w = 4.2;

    // 1px architectural grid (64px major, 16px minor)
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 16) {
      ctx.strokeStyle = x % 64 === 0 ? 'rgba(38,44,58,0.9)' : 'rgba(38,44,58,0.32)';
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 16) {
      ctx.strokeStyle = y % 64 === 0 ? 'rgba(38,44,58,0.9)' : 'rgba(38,44,58,0.32)';
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke();
    }
    // centerline
    ctx.strokeStyle = 'rgba(142,152,168,0.35)'; ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.moveTo(xs, cy + 0.5); ctx.lineTo(xn, cy + 0.5); ctx.stroke(); ctx.setLineDash([]);

    const env = (x) => {
      if (x < xb0) return smooth((x - xs) / (W * 0.1));
      return Math.exp(-(x - xb0) / (0.33 * (xb1 - xb0)));
    };
    const phase = (x) => (x - xs) * k - t * w;

    // longitudinal particle field (compression = brighter)
    for (let r = -5; r <= 5; r++) {
      const y0 = cy + r * (plate / 5.6);
      for (let x0 = xs; x0 < xb1; x0 += 14) {
        const e = env(x0);
        const s = Math.sin(phase(x0));
        const px = x0 + 6 * e * s;
        ctx.globalAlpha = Math.min(1, e) * (0.28 + 0.62 * (0.5 + 0.5 * -Math.cos(phase(x0))));
        ctx.fillStyle = C.amber;
        ctx.fillRect(px - 1, y0 - 1, 2, 2);
      }
    }
    ctx.globalAlpha = 1;

    // pressure waveform p(t)
    ctx.strokeStyle = C.amber; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let x = xs; x <= xb1; x += 3) {
      const y = cy + amp * env(x) * Math.sin(phase(x));
      x === xs ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // boundary layer: perforated entry plate
    ctx.strokeStyle = C.white; ctx.lineWidth = 2; ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.moveTo(xb0, cy - plate - 26); ctx.lineTo(xb0, cy + plate + 26); ctx.stroke(); ctx.setLineDash([]);

    // boundary layer: housing + electrodes
    ctx.strokeStyle = C.hair; ctx.lineWidth = 1;
    ctx.strokeRect(xb0 + 0.5, cy - plate - 26 + 0.5, xb1 - xb0, 2 * (plate + 26));
    ctx.fillStyle = 'rgba(0,229,255,0.04)';
    ctx.fillRect(xb0, cy - plate, xb1 - xb0, 2 * plate);
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xb0 + 6, cy - plate); ctx.lineTo(xb1 - 6, cy - plate);
    ctx.moveTo(xb0 + 6, cy + plate); ctx.lineTo(xb1 - 6, cy + plate); ctx.stroke();

    // E-field between plates: dashes flow with dE/dt, alpha follows |sin|
    ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
    for (let x = xb0 + 12; x < xb1 - 8; x += 12) {
      const a = Math.abs(Math.sin(t * w - (x - xb0) * k));
      ctx.strokeStyle = `rgba(0,229,255,${(0.12 + 0.7 * a).toFixed(3)})`;
      ctx.lineDashOffset = -t * 26 * Math.sign(Math.sin(t * w - (x - xb0) * k) || 1);
      ctx.beginPath(); ctx.moveTo(x + 0.5, cy - plate + 3); ctx.lineTo(x + 0.5, cy + plate - 3); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.lineDashOffset = 0;

    // output trace + displacement-current pulses
    ctx.strokeStyle = 'rgba(0,229,255,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(xb1, cy + 0.5); ctx.lineTo(xn - 9, cy + 0.5); ctx.stroke();
    for (let x = xb1; x < xn - 10; x += 2) {
      const a = Math.pow(0.5 + 0.5 * Math.sin((x - xb1) * 0.07 - t * 5.4), 4);
      ctx.fillStyle = `rgba(0,229,255,${(a * 0.95).toFixed(3)})`;
      ctx.fillRect(x, cy - 1.5, 2, 3);
    }

    // telemetry node
    const blink = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 1;
    ctx.strokeRect(xn - 9 + 0.5, cy - 9 + 0.5, 18, 18);
    ctx.fillStyle = C.amber; ctx.globalAlpha = 0.35 + 0.65 * blink;
    ctx.fillRect(xn - 3, cy - 3, 6, 6); ctx.globalAlpha = 1;

    // annotations
    if (W > 520) {
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textBaseline = 'alphabetic';
      const lab = (x, y, txt, col, align) => { ctx.fillStyle = col; ctx.textAlign = align || 'left'; ctx.fillText(txt, x, y); };
      const yt = cy - plate - 36, yb = cy + plate + 44;
      lab(xs + 8, cy - amp - 22, 'p(t)  ACOUSTIC INPUT', C.amber);
      lab(xb0, yt, 'BOUNDARY LAYER δ', C.white);
      lab(xb0, yb, 'E(t) ∥ ELECTRODE STACK', C.cyan);
      lab(xb1 + 14, cy - 14, 'J_d = ε₀ ∂E/∂t', C.cyan);
      lab(xn, cy + 30, 'TELEMETRY NODE', C.slate, 'center');
      // leader ticks
      ctx.strokeStyle = C.slate; ctx.lineWidth = 1;
      [[xb0, yt + 6, cy - plate - 26], [xn, cy + 12, cy + 22]].forEach(([x, a, b]) => {
        ctx.beginPath(); ctx.moveTo(x + 0.5, a); ctx.lineTo(x + 0.5, b); ctx.stroke();
      });
    }

    if (hud.spl && performance.now() - lastHud > 140) {
      lastHud = performance.now();
      const spl = 98 + 1.6 * Math.sin(t * 1.7) + 0.6 * Math.sin(t * 5.1);
      const jd = 3.2 * (0.55 + 0.45 * Math.abs(Math.sin(t * w * 0.5)));
      hud.spl.textContent = spl.toFixed(1) + ' dB';
      hud.jd.textContent = jd.toFixed(2) + ' nA/cm²';
      if (hud.node) hud.node.textContent = 'ONLINE · ' + (35 + Math.round(6 * Math.sin(t))) + ' µW';
    }
  }

  function loop(now) {
    if (!running) return;
    draw((now - T0) / 1000);
    raf = requestAnimationFrame(loop);
  }
  function start() { if (reduce || running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  new ResizeObserver(resize).observe(cv);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  resize();
  if (reduce) draw(0.9); else start();
})();
