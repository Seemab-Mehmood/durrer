/**
 * DURER — brand guidelines interactions + CAD schematic generator.
 * 1) One-click hex copy on swatches.  2) D-2 rack baffle drawing (EIA-310-D dimensions).
 */
(function () {
  'use strict';

  // ---------- one-click hex copy ----------
  const toast = document.getElementById('toast');
  let tt;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 1600);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) { /* noop */ }
      ta.remove(); return ok;
    }
  }
  document.querySelectorAll('.sw').forEach((b) => {
    b.setAttribute('aria-label', `${b.querySelector('.sw__n').textContent} ${b.dataset.hex} — copy hex`);
    b.addEventListener('click', async () => {
      const hexEl = b.querySelector('.sw__h'), hex = b.dataset.hex;
      const ok = await copy(hex);
      say(ok ? `Copied ${hex}` : `Copy failed — ${hex}`);
      if (ok) {
        b.classList.add('copied'); hexEl.textContent = 'COPIED';
        setTimeout(() => { b.classList.remove('copied'); hexEl.textContent = hex; }, 1200);
      }
    });
  });

  // ---------- CAD schematic ----------
  const host = document.getElementById('schematic');
  if (!host) return;

  const W = 482.6, U = 44.45, H2 = 2 * U;                  // 19" panel, 2U
  const OPEN = 450.85, HOLE_SPAN = 465.1;                    // EIA-310-D
  const f = (n) => +n.toFixed(2);
  const line = (x1, y1, x2, y2, cls, extra = '') => `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${extra}/>`;
  const rect = (x, y, w, h, cls, rx = 0) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}"/>`;
  const text = (x, y, s, cls = 't', anchor = 'start') => `<text class="${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}">${s}</text>`;

  function dimH(x1, x2, y, label, edge) {
    const s = Math.sign(edge - y) || 1;
    return line(x1, edge - s * 2, x1, y - s * 4, 'd') + line(x2, edge - s * 2, x2, y - s * 4, 'd') +
      line(x1, y, x2, y, 'd', 'marker-start="url(#arr)" marker-end="url(#arr)"') +
      text((x1 + x2) / 2, y - 5, label, 't', 'middle');
  }
  function dimV(y1, y2, x, label, edge) {
    const s = Math.sign(edge - x) || 1;
    return line(edge - s * 2, y1, x - s * 4, y1, 'd') + line(edge - s * 2, y2, x - s * 4, y2, 'd') +
      line(x, y1, x, y2, 'd', 'marker-start="url(#arr)" marker-end="url(#arr)"') +
      `<text class="t" transform="translate(${f(x - 6)} ${f((y1 + y2) / 2)}) rotate(-90)" text-anchor="middle">${label}</text>`;
  }

  let s = '';
  s += `<defs>
    <marker id="arr" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L8 4L0 7z" fill="#8E98A8"/></marker>
    <marker id="arrA" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L8 4L0 7z" fill="#FF9F1C"/></marker>
    <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#8E98A8" stroke-width=".7" stroke-opacity=".7"/></pattern>
  </defs>`;
  s += rect(8, 8, 984, 504, 'frame');
  s += text(60, 36, 'FRONT ELEVATION  —  SCALE 1:1', 'tt');
  s += text(60, 256, 'PLAN VIEW  —  SCALE 1:1', 'tt');
  s += text(660, 56, 'SECTION A–A  —  SCALE 2:1', 'tt');

  // ===== Front elevation (translate 60,100) =====
  let g = rect(0, 0, W, H2, 'oh');
  const holeY = [6.35, 22.225, 38.1];
  for (let u = 0; u < 2; u++) holeY.forEach((o) => {
    const cy = u * U + o;
    [(W - HOLE_SPAN) / 2, W - (W - HOLE_SPAN) / 2].forEach((cx) => { g += rect(cx - 4.75, cy - 3.55, 9.5, 7.1, 'o', 1.5); });
  });
  const ax = (W - OPEN) / 2;
  g += rect(ax, 3, OPEN, H2 - 6, 'cl');
  for (let i = 0; i < 9; i++) g += rect(ax + 14, 7 + i * 9.1, OPEN - 28, 4.2, 'c', 2.1);
  // centerlines
  g += line(W / 2, -10, W / 2, H2 + 10, 'th');
  g += dimH(0, W, -34, '482.60 (19.00 IN)', 0);
  g += dimH(ax, ax + OPEN, -14, '450.85 APERTURE', 3);
  g += dimH((W - HOLE_SPAN) / 2, W - (W - HOLE_SPAN) / 2, H2 + 26, '465.10 MOUNTING HOLE CTR', H2);
  g += dimV(0, H2, -26, '88.90 (2U)', 0);
  g += dimV(0, U, W + 26, '44.45 (1U)', W);
  g += text(W + 40, H2 / 2 + 3, 'EIA-310-D', 'ta');
  s += `<g transform="translate(60 100)">${g}</g>`;

  // ===== Plan view (translate 60,320) =====
  const D = 80;
  g = rect(0, 0, W, D, 'oh');
  g += rect(ax, 0, OPEN, 4, 'a');                           // micro-perforated entry plate
  const cells = 12, cw = (OPEN - 12) / cells;
  for (let i = 0; i < cells; i++) g += rect(ax + 6 + i * cw + 2, 22, cw - 4, 40, 'c');
  g += rect(ax, 12, OPEN, 5, 'hatch', 0).replace('class="hatch"', 'fill="url(#hatch)" stroke="none"');
  for (let i = 0; i < 6; i++) g += line(ax + OPEN * (i + .5) / 6, -34, ax + OPEN * (i + .5) / 6, -4, 'a', 'marker-end="url(#arrA)"');
  g += text(ax, -40, 'INCIDENT ACOUSTIC / AIRFLOW', 'ta');
  g += text(ax + OPEN - 4, D + 22, 'ELECTRODE CELL ×12 · DISPLACEMENT-CURRENT STACK', 'tc', 'end');
  g += dimV(0, D, -26, '80.00', 0);
  s += `<g transform="translate(60 320)">${g}</g>`;

  // ===== Section A–A (translate 660,100) @2x =====
  const k = 2, sd = D * k, sh = H2 * k;
  g = rect(0, 0, sd, sh, 'oh');
  g += line(10, 0, 10, sh, 'a', 'stroke-dasharray="6 4" stroke-width="2"');                // perforated plate
  g += rect(10, 12, 70, sh - 24, 'hatch', 0).replace('class="hatch"', 'fill="url(#hatch)" stroke="#8E98A8" stroke-width=".75"');
  for (let i = 0; i < 7; i++) g += line(10, 22 + i * ((sh - 44) / 6), 80, 22 + i * ((sh - 44) / 6), 'a', 'stroke-width=".75"');
  g += rect(96, 12, 4, sh - 24, 'c') + rect(108, 12, 4, sh - 24, 'c');                         // electrodes
  g += rect(100, 12, 8, sh - 24, 'o').replace('class="o"', 'fill="url(#hatch)" stroke="#00E5FF" stroke-width=".75"'); // dielectric
  g += rect(122, sh - 64, 30, 44, 'a');                                                         // telemetry PCB
  g += line(112, sh - 42, 122, sh - 42, 'cl');
  g += line(sd, 0, sd, sh, 'o', 'stroke-width="3"');                                           // rear flange
  g += dimH(0, sd, -16, '80.00', 0);
  g += dimV(0, sh, -22, '88.90', 0);
  g += `<polyline class="th" points="-40,${f(sh / 2)} ${sd + 20},${f(sh / 2)}"/>`;
  // callouts
  const call = (x1, y1, x2, y2, n, cls) => line(x1, y1, x2, y2, 'd') + `<circle cx="${x2}" cy="${y2 + 8}" r="8" class="d"/>` + text(x2, y2 + 11.5, n, cls, 'middle');
  g += call(10, sh, 10, sh + 20, '1', 'ta');
  g += call(45, sh - 12, 45, sh + 20, '2', 'ta');
  g += call(104, sh - 12, 104, sh + 20, '3', 'tc');
  g += call(137, sh - 20, 137, sh + 20, '4', 'ta');
  g += text(0, sh + 62, '1  MICRO-PERFORATED ENTRY PLATE', 'ta') + text(0, sh + 78, '2  VISCOUS DAMPING CHANNEL', 'ta') +
       text(0, sh + 94, '3  ELECTRODE + DIELECTRIC STACK', 'tc') + text(0, sh + 110, '4  TELEMETRY PCB (BLE 5.3)', 'ta');
  s += `<g transform="translate(660 100)">${g}</g>`;

  // ===== Title block =====
  const tx = 600, ty = 410, tw = 392, th = 102;
  let tb = rect(tx, ty, tw, th, 'frame').replace('class="frame"', 'class="d"');
  tb += line(tx, ty + 34, tx + tw, ty + 34, 'd') + line(tx, ty + 68, tx + tw, ty + 68, 'd') + line(tx + 196, ty + 34, tx + 196, ty + th, 'd');
  tb += text(tx + 12, ty + 22, 'DURER SYSTEMS, INC.', 'tt');
  tb += text(tx + tw - 12, ty + 22, '19-IN ACOUSTIC BAFFLE · 2U (D-2)', 't', 'end');
  tb += text(tx + 12, ty + 56, 'DWG NO. DS-BF-2U-001', 't') + text(tx + 208, ty + 56, 'REV B · SHEET 1/1', 't');
  tb += text(tx + 12, ty + 90, 'UNITS: MM · EIA-310-D', 't') + text(tx + 208, ty + 90, 'PRELIMINARY — ILLUSTRATIVE', 'ta');
  s += tb;

  host.innerHTML = `<svg viewBox="0 0 1000 520" role="img" aria-label="Front elevation, plan view and section A–A of the D-2 two-unit, 19-inch rack acoustic baffle">${s}</svg>`;
})();
