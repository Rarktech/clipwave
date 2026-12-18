"use client";

import { useEffect, useRef } from "react";

// [lat, lon] — Lagos first; arcs go from Lagos to each other city
const CITIES: [number, number][] = [
  [6.5, 3.4], [9.1, 7.5], [4.8, 7.0], [12.0, 8.5], [7.4, 3.9], [6.4, 7.5],
  [5.6, -0.2], [51.5, -0.1], [-1.3, 36.8], [-26.2, 28.0], [40.7, -74.0], [25.2, 55.3],
];
const R = Math.PI / 180;

export function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = 1400;
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const t = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(t) * r, y, Math.sin(t) * r];
    });
    const toVec = ([lat, lon]: [number, number]) => [Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R)];
    const cities = CITIES.map(toVec);

    let rot = -3.4 * R, tilt = -10 * R, drag: { x: number; y: number; r: number; t: number } | null = null, raf = 0, t0 = performance.now();

    const proj = (p: number[], w: number, h: number, s: number) => {
      const [x0, y0, z0] = p;
      const x1 = x0 * Math.cos(rot) - z0 * Math.sin(rot);
      const z1 = x0 * Math.sin(rot) + z0 * Math.cos(rot);
      const y2 = y0 * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = y0 * Math.sin(tilt) + z1 * Math.cos(tilt);
      return [w / 2 + x1 * s, h / 2 - y2 * s, z2];
    };

    const draw = (now: number) => {
      const dpr = devicePixelRatio || 1;
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!drag && !still) rot += (now - t0) * 0.00012;
      t0 = now;
      const s = Math.min(w, h) * 0.44;
      const dark = document.documentElement.classList.contains("dark");

      const g = ctx.createRadialGradient(w / 2, h / 2, s * 0.6, w / 2, h / 2, s * 1.25);
      g.addColorStop(0, "rgba(124,58,237,0.18)");
      g.addColorStop(1, "rgba(124,58,237,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const p of pts) {
        const [x, y, z] = proj(p, w, h, s);
        if (z < 0) continue;
        ctx.fillStyle = dark ? `rgba(220,200,255,${0.25 + z * 0.6})` : `rgba(40,20,70,${0.1 + z * 0.35})`;
        ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }

      const lagos = cities[0];
      cities.slice(1).forEach((c, i) => {
        ctx.beginPath();
        let started = false;
        for (let k = 0; k <= 32; k++) {
          const f = k / 32;
          const v = lagos.map((a, j) => a * (1 - f) + c[j] * f);
          const len = Math.hypot(...v);
          const lift = 1 + Math.sin(f * Math.PI) * 0.18;
          const [x, y, z] = proj(v.map((a) => (a / len) * lift), w, h, s);
          if (z < -0.05) { started = false; continue; }
          if (started) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          started = true;
        }
        const pulse = still ? 1 : 0.5 + 0.5 * Math.sin(now / 600 + i);
        ctx.strokeStyle = `rgba(168,85,247,${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });

      cities.forEach((c, i) => {
        const [x, y, z] = proj(c, w, h, s);
        if (z < 0) return;
        ctx.fillStyle = i === 0 ? "#fff" : "#C084FC";
        ctx.beginPath();
        ctx.arc(x, y, i === 0 ? 4 : 2.6, 0, Math.PI * 2);
        ctx.fill();
        if (i === 0) {
          ctx.strokeStyle = "rgba(168,85,247,0.6)";
          ctx.beginPath();
          ctx.arc(x, y, 8 + ((now / 60) % 12), 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, r: rot, t: tilt }; cv.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      rot = drag.r + (e.clientX - drag.x) * 0.006;
      tilt = Math.max(-1, Math.min(1, drag.t + (e.clientY - drag.y) * 0.004));
    };
    const up = () => { drag = null; cv.style.cursor = "grab"; };
    cv.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
  }, []);

  return <canvas ref={ref} aria-label="Globe showing views reaching Nigerian creators from around the world" className="block aspect-[1100/660] w-full cursor-grab touch-pan-y" />;
}
