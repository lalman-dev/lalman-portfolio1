import { useEffect } from "react";
import type { RefObject } from "react";
import { useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Smoothed pointer position in [-0.5, 0.5] relative to the viewport.
 * Writes only to motion values (no React state). Stays at 0 on touch and with reduced motion.
 */
export function useDepthPointer(target: RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 70, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 70, damping: 18, mass: 0.6 });

  useEffect(() => {
    const el = target.current;
    if (!el || reduce) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX / window.innerWidth - 0.5);
      y.set(e.clientY / window.innerHeight - 0.5);
    };
    const leave = () => {
      x.set(0);
      y.set(0);
    };

    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [target, reduce, x, y]);

  return { x: sx, y: sy };
}
