"use client";

import { useEffect, useRef } from "react";

interface Mote {
  x: number;
  y: number;
  r: number;
  rise: number;
  sway: number;
  phase: number;
  speed: number;
  base: number;
}

export function GoldDust({
  className,
  max = 200,
}: {
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const g: CanvasRenderingContext2D = context;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const pointer = { x: -9999, y: -9999 };
    let w = 0;
    let h = 0;
    let motes: Mote[] = [];
    let raf = 0;
    let running = false;
    let last = 0;
    let inView = true;

    const spawn = (anywhere: boolean): Mote => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 8,
      r: 0.4 + Math.random() * 1.1,
      rise: 5 + Math.random() * 11,
      sway: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      speed: 0.3 + Math.random() * 0.7,
      base: 0.2 + Math.random() * 0.5,
    });

    const render = (dt: number, t: number) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y -= m.rise * dt;
        const px = m.x + Math.sin(t * m.speed + m.phase) * m.sway;

        // gentle push away from the cursor (120px radius)
        const dx = px - pointer.x;
        const dy = m.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0 && d2 < 14400) {
          const d = Math.sqrt(d2);
          const push = (1 - d / 120) * 80 * dt;
          m.x += (dx / d) * push;
          m.y += (dy / d) * push;
        }

        if (m.y < -8) {
          motes[i] = spawn(false);
          continue;
        }

        const edge = Math.max(0, Math.min(1, m.y / 90, (h - m.y) / 40));
        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.6 * m.speed + m.phase * 2);
        const a = m.base * twinkle * edge;
        if (a <= 0.01) continue;

        g.fillStyle = `rgba(206,176,112,${a.toFixed(3)})`;
        g.beginPath();
        g.arc(px, m.y, m.r, 0, Math.PI * 2);
        g.fill();

        if (m.r > 1) {
          g.fillStyle = `rgba(206,176,112,${(a * 0.22).toFixed(3)})`;
          g.beginPath();
          g.arc(px, m.y, m.r * 3.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(max, Math.round((w * h) / 16000));
      motes = Array.from({ length: count }, () => spawn(true));
      if (reduce) render(0, 0); // one still frame
    };

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      render(dt, now / 1000);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduce) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const sync = () => {
      if (inView && !document.hidden) start();
      else stop();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(resize);

    io.observe(canvas);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", sync);

    resize();
    sync();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [max]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
