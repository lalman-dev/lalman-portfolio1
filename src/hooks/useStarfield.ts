import { useEffect } from "react";
import type { RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const GOLD = "226,190,120";
const IVORY = "240,232,216";

interface P {
  x: number;
  y: number;
  r: number;
  a: number;
  vx: number;
  vy: number;
  sway: number;
  sp: number;
  ph: number;
  gold: boolean;
}

interface Shoot {
  x: number;
  y: number;
  dx: number;
  dy: number;
  speed: number;
  len: number;
  t: number;
  dur: number;
}

function sprite(rgb: string, size = 64) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const grd = g.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grd.addColorStop(0, `rgba(${rgb},1)`);
  grd.addColorStop(0.25, `rgba(${rgb},0.4)`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function make(
  w: number,
  h: number,
  r: [number, number],
  a: [number, number],
  v: [number, number],
  sway: number,
  up: boolean,
): P {
  const speed = rand(v[0], v[1]);
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    r: rand(r[0], r[1]),
    a: rand(a[0], a[1]),
    vx: up ? speed * 0.35 : -speed * 0.5,
    vy: up ? -speed : -speed * 0.35,
    sway,
    sp: rand(0.4, 1.6),
    ph: Math.random() * Math.PI * 2,
    gold: Math.random() < 0.62,
  };
}

/**
 * Two canvases driven by one loop: a background sky (far + mid stars, shooting
 * stars) and a sparse foreground of soft motes. No React state per frame; the
 * loop stops when the root is off-screen or the tab is hidden, and reduced
 * motion renders a single still frame.
 */
export function useStarfield({
  back,
  front,
  root,
}: {
  back: RefObject<HTMLCanvasElement | null>;
  front: RefObject<HTMLCanvasElement | null>;
  root: RefObject<HTMLElement | null>;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const bc = back.current;
    const fc = front.current;
    const host = root.current;
    if (!bc || !fc || !host) return;
    const bctx = bc.getContext("2d");
    const fctx = fc.getContext("2d");
    if (!bctx || !fctx) return;
    const bg: CanvasRenderingContext2D = bctx;
    const fg: CanvasRenderingContext2D = fctx;

    const goldSprite = sprite(GOLD);
    const ivorySprite = sprite(IVORY);

    let bw = 0;
    let bh = 0;
    let fw = 0;
    let fh = 0;
    let far: P[] = [];
    let mid: P[] = [];
    let motes: P[] = [];
    let shoot: Shoot | null = null;
    let nextShoot = 3.4;
    let narrow = false;
    let t = 0;
    let acc = 0;
    let last = 0;
    let raf = 0;
    let running = false;
    let inView = true;

    // `res` is pixels per CSS pixel. The soft foreground motes render at half
    // resolution (a quarter of the pixels to upload each frame).
    const fit = (
      c: HTMLCanvasElement,
      g: CanvasRenderingContext2D,
      res: number,
    ) => {
      const rect = c.getBoundingClientRect();
      c.width = Math.round(rect.width * res);
      c.height = Math.round(rect.height * res);
      g.setTransform(res, 0, 0, res, 0, 0);
      return { w: rect.width, h: rect.height };
    };

    const build = () => {
      ({ w: bw, h: bh } = fit(
        bc,
        bg,
        Math.min(window.devicePixelRatio || 1, 1.25),
      ));
      ({ w: fw, h: fh } = fit(fc, fg, 0.5));
      if (!bw || !bh) return;
      narrow = bw < 700;
      const area = bw * bh;
      const nFar = Math.round(area / (narrow ? 7000 : 4200));
      const nMid = Math.round(area / (narrow ? 16000 : 9000));
      const nMote = Math.max(
        6,
        Math.min(32, Math.round((fw * fh) / (narrow ? 34000 : 40000))),
      );
      far = Array.from({ length: nFar }, () =>
        make(bw, bh, [0.45, 1], [0.35, 0.9], [1.5, 3.5], 0, false),
      );
      mid = Array.from({ length: nMid }, () =>
        make(bw, bh, [0.9, 1.8], [0.5, 1], [4, 9], 0, false),
      );
      motes = Array.from({ length: nMote }, () =>
        make(fw, fh, [1.4, 4.2], [0.2, 0.55], [12, 30], 14, true),
      );
      draw(0);
    };

    const spawnShoot = (): Shoot => {
      const ang = rand(24, 34) * (Math.PI / 180);
      return {
        x: rand(0.3, 0.68) * bw,
        y: rand(0.02, 0.2) * bh,
        dx: -Math.cos(ang),
        dy: Math.sin(ang),
        speed: rand(820, 1100) * (narrow ? 0.6 : 1),
        len: rand(210, 320) * (narrow ? 0.6 : 1),
        t: 0,
        dur: rand(0.9, 1.25),
      };
    };

    const wrap = (p: P, w: number, h: number) => {
      if (p.x < -6) p.x = w + 6;
      else if (p.x > w + 6) p.x = -6;
      if (p.y < -6) p.y = h + 6;
      else if (p.y > h + 6) p.y = -6;
    };

    const draw = (dt: number) => {
      bg.clearRect(0, 0, bw, bh);
      fg.clearRect(0, 0, fw, fh);

      for (const p of far) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        wrap(p, bw, bh);
        bg.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t * p.sp + p.ph));
        bg.fillStyle = `rgb(${p.gold ? GOLD : IVORY})`;
        bg.fillRect(p.x, p.y, p.r * 2, p.r * 2);
      }

      for (const p of mid) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        wrap(p, bw, bh);
        const a = p.a * (0.6 + 0.4 * Math.sin(t * p.sp + p.ph));
        const s = p.r * 7;
        bg.globalAlpha = a * 0.55;
        bg.drawImage(
          p.gold ? goldSprite : ivorySprite,
          p.x - s / 2,
          p.y - s / 2,
          s,
          s,
        );
        bg.globalAlpha = a;
        bg.fillStyle = `rgb(${p.gold ? GOLD : IVORY})`;
        bg.fillRect(p.x, p.y, p.r, p.r);
      }

      if (shoot) {
        const s = shoot;
        s.t += dt;
        const k = s.t / s.dur;
        if (k >= 1) {
          shoot = null;
        } else {
          const env = Math.sin(Math.PI * k) ** 0.8;
          const hx = s.x + s.dx * s.speed * s.t;
          const hy = s.y + s.dy * s.speed * s.t;
          const len = s.len * Math.min(1, k * 3 + 0.2);
          const tx = hx - s.dx * len;
          const ty = hy - s.dy * len;
          const grad = bg.createLinearGradient(hx, hy, tx, ty);
          grad.addColorStop(0, `rgba(255,244,214,${(0.9 * env).toFixed(3)})`);
          grad.addColorStop(0.3, `rgba(${GOLD},${(0.5 * env).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${GOLD},0)`);
          bg.globalAlpha = 1;
          bg.strokeStyle = grad;
          bg.lineWidth = 1.8;
          bg.lineCap = "round";
          bg.beginPath();
          bg.moveTo(hx, hy);
          bg.lineTo(tx, ty);
          bg.stroke();
          bg.globalAlpha = 0.85 * env;
          bg.drawImage(ivorySprite, hx - 9, hy - 9, 18, 18);
        }
      }
      bg.globalAlpha = 1;

      for (const p of motes) {
        p.x += (p.vx + Math.sin(t * p.sp + p.ph) * p.sway) * dt;
        p.y += p.vy * dt;
        wrap(p, fw, fh);
        const s = p.r * 8;
        fg.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(t * p.sp * 0.8 + p.ph));
        fg.drawImage(
          p.gold ? goldSprite : ivorySprite,
          p.x - s / 2,
          p.y - s / 2,
          s,
          s,
        );
      }
      fg.globalAlpha = 1;
    };

    const frame = (now: number) => {
      if (!running) return;
      acc += Math.min((now - last) / 1000, 0.05);
      last = now;
      // Slow drift needs ~30fps; a shooting star gets every frame.
      if (!shoot && acc < 0.03) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = acc;
      acc = 0;
      t += dt;
      nextShoot -= dt;
      if (!shoot && nextShoot <= 0) {
        shoot = spawnShoot();
        nextShoot = rand(narrow ? 8 : 6, narrow ? 15 : 12);
      }
      draw(dt);
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const sync = () => {
      if (reduce) return;
      if (inView && !document.hidden) {
        if (running) return;
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        stop();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(build);

    io.observe(host);
    ro.observe(bc);
    ro.observe(fc);
    document.addEventListener("visibilitychange", sync);
    build();
    sync();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [back, front, root, reduce]);
}
