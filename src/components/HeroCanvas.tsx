import { useEffect, useRef } from 'react';

/**
 * Hardware-accelerated background acoustic boundary-layer wave canvas for the Hero right column.
 * Visualizes incident server-fan longitudinal pressure waves (Acoustic Amber) entering a
 * viscous boundary-layer electrode stack and converting into Displacement Cyan current pulses.
 */
export function HeroAcousticCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    const t0 = performance.now();

    const resize = () => {
      const rect = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      cv.width = Math.max(1, Math.round(width * dpr));
      cv.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) draw(1.2);
    };

    const smooth = (x: number) => {
      const c = Math.max(0, Math.min(1, x));
      return c * c * (3 - 2 * c);
    };

    const draw = (t: number) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const cy = height * 0.5;
      const xs = width * 0.05;
      const xb0 = width * 0.44;
      const xb1 = width * 0.68;
      const xn = width * 0.92;
      const amp = Math.min(54, height * 0.16);
      const plateHalf = Math.min(74, height * 0.24);
      const k = 0.052;
      const omega = 4.0;

      // Subtle centerline
      ctx.strokeStyle = 'rgba(142, 152, 168, 0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.moveTo(xs, cy + 0.5);
      ctx.lineTo(xn, cy + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      const env = (x: number) => {
        if (x < xb0) return smooth((x - xs) / Math.max(1, width * 0.14));
        return Math.exp(-(x - xb0) / Math.max(1, 0.34 * (xb1 - xb0)));
      };
      const phase = (x: number) => (x - xs) * k - t * omega;

      // Longitudinal acoustic particle grid (Amber compression zones)
      for (let row = -4; row <= 4; row++) {
        const y0 = cy + row * (plateHalf / 4.4);
        for (let x0 = xs; x0 < xb1; x0 += 14) {
          const e = env(x0);
          const s = Math.sin(phase(x0));
          const px = x0 + 5.5 * e * s;
          ctx.globalAlpha = Math.min(1, e) * (0.22 + 0.65 * (0.5 + 0.5 * -Math.cos(phase(x0))));
          ctx.fillStyle = '#FF9F1C';
          ctx.fillRect(px - 1, y0 - 1, 2, 2);
        }
      }
      ctx.globalAlpha = 1;

      // Acoustic pressure wave p(t)
      ctx.strokeStyle = '#FF9F1C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = xs; x <= xb1; x += 2.5) {
        const y = cy + amp * env(x) * Math.sin(phase(x));
        if (x === xs) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Micro-perforated acoustic entry plate
      ctx.strokeStyle = '#F4F6F9';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.moveTo(xb0, cy - plateHalf - 20);
      ctx.lineTo(xb0, cy + plateHalf + 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Boundary-layer housing & Cyan electrode stack
      ctx.strokeStyle = '#262C3A';
      ctx.lineWidth = 1;
      ctx.strokeRect(xb0 + 0.5, cy - plateHalf - 20 + 0.5, xb1 - xb0, 2 * (plateHalf + 20));
      ctx.fillStyle = 'rgba(0, 229, 255, 0.05)';
      ctx.fillRect(xb0, cy - plateHalf, xb1 - xb0, 2 * plateHalf);

      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xb0 + 6, cy - plateHalf);
      ctx.lineTo(xb1 - 6, cy - plateHalf);
      ctx.moveTo(xb0 + 6, cy + plateHalf);
      ctx.lineTo(xb1 - 6, cy + plateHalf);
      ctx.stroke();

      // E-field vertical flux lines oscillating between electrode plates
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      for (let x = xb0 + 12; x < xb1 - 8; x += 11) {
        const waveVal = Math.sin(t * omega - (x - xb0) * k);
        const alpha = 0.14 + 0.72 * Math.abs(waveVal);
        ctx.strokeStyle = `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
        ctx.lineDashOffset = -t * 24 * (waveVal >= 0 ? 1 : -1);
        ctx.beginPath();
        ctx.moveTo(x + 0.5, cy - plateHalf + 4);
        ctx.lineTo(x + 0.5, cy + plateHalf - 4);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;

      // Output bus + Displacement Cyan current pulses
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xb1, cy + 0.5);
      ctx.lineTo(xn - 10, cy + 0.5);
      ctx.stroke();

      for (let x = xb1; x < xn - 11; x += 2) {
        const pulse = Math.pow(0.5 + 0.5 * Math.sin((x - xb1) * 0.08 - t * 5.6), 4);
        ctx.fillStyle = `rgba(0, 229, 255, ${(pulse * 0.95).toFixed(3)})`;
        ctx.fillRect(x, cy - 1.5, 2, 3);
      }

      // Autonomous IoT telemetry node
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(xn - 10 + 0.5, cy - 10 + 0.5, 20, 20);
      ctx.fillStyle = '#FF9F1C';
      ctx.globalAlpha = 0.35 + 0.65 * pulse;
      ctx.fillRect(xn - 3.5, cy - 3.5, 7, 7);
      ctx.globalAlpha = 1;

      // Precision CAD callout labels
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#FF9F1C';
      ctx.textAlign = 'left';
      ctx.fillText('p(t) 98 dB FAN WAVE', xs, cy - plateHalf - 28);

      ctx.fillStyle = '#F4F6F9';
      ctx.fillText('BOUNDARY LAYER δ', xb0, cy - plateHalf - 28);

      ctx.fillStyle = '#00E5FF';
      ctx.fillText('E(t) ELECTRODE STACK', xb0, cy + plateHalf + 38);

      ctx.textAlign = 'right';
      ctx.fillText('J_d = ε₀εᵣ ∂E/∂t', xn, cy - 22);
      ctx.fillStyle = '#8E98A8';
      ctx.fillText('IoT NODE 35µW', xn + 6, cy + 32);
    };

    const loop = (now: number) => {
      if (!running) return;
      draw((now - t0) / 1000);
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (prefersReduced || running || !visible || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(loop);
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
    if (prefersReduced) draw(1.2);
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
      className="h-full w-full block"
      aria-label="Boundary-layer acoustic wave to displacement current schematic animation"
    />
  );
}
