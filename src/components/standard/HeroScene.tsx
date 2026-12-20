"use client";

import { motion, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useStarfield } from "@/hooks/useStarfield";
import { HeroVisual } from "./HeroVisual";

const EASE = [0.22, 1, 0.36, 1] as const;
const RANGE = [-0.5, 0.5];
const BOX =
  "absolute right-0 top-0 aspect-[4/5] h-[64dvh] lg:bottom-0 lg:h-auto";

function useShift(
  px: MotionValue<number>,
  py: MotionValue<number>,
  ax: number,
  ay: number,
) {
  return {
    x: useTransform(px, RANGE, [-ax, ax]),
    y: useTransform(py, RANGE, [-ay, ay]),
  };
}

/**
 * Cinematic CSS-3D scene. Back to front: atmosphere, sky canvas (stars and
 * shooting stars), backlight halo, portrait, key light, foreground motes.
 * Pointer values move each layer by a different amount; without a pointer
 * the layers simply rest in place.
 */
export function HeroScene({
  px,
  py,
  image,
  alt,
}: {
  px: MotionValue<number>;
  py: MotionValue<number>;
  image?: string;
  alt: string;
}) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const moteRef = useRef<HTMLCanvasElement>(null);
  useStarfield({ back: skyRef, front: moteRef, root: rootRef });

  const rotateY = useTransform(px, RANGE, [-2.2, 2.2]);
  const rotateX = useTransform(py, RANGE, [1.5, -1.5]);
  const atmosphere = useShift(px, py, 6, 4);
  const sky = useShift(px, py, 16, 10);
  const halo = useShift(px, py, 14, 8);
  const portrait = useShift(px, py, 10, 6);
  const light = useShift(px, py, 40, 26);
  const motes = useShift(px, py, 46, 30);

  const fade = (delay: number, duration = 1.6) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration, delay, ease: EASE },
        };

  return (
    <div ref={rootRef} className="hero-persp absolute inset-0">
      <motion.div
        className="hero-3d absolute inset-0"
        style={{ rotateX, rotateY }}
      >
        {/* 1. atmosphere */}
        <motion.div
          aria-hidden="true"
          className="hero-atmosphere absolute -inset-[8%]"
          style={{ ...atmosphere, z: -220 }}
          {...fade(0, 2)}
        />

        {/* 2. sky: tiny stars at two depths + occasional shooting star */}
        <motion.div
          aria-hidden="true"
          className="absolute -inset-[6%]"
          style={{ ...sky, z: -160 }}
          {...fade(0.3, 2.4)}
        >
          <canvas ref={skyRef} className="h-full w-full" />
        </motion.div>

        {/* 3. backlight halo, shaped to the portrait */}
        <motion.div
          aria-hidden="true"
          className={`hero-halo pointer-events-none ${BOX}`}
          style={{ ...halo, z: -60 }}
          {...fade(0.4, 2.2)}
        />

        {/* 4. portrait */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ ...portrait, z: 0 }}
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, scale: 1.05 },
                animate: { opacity: 1, scale: 1 },
                transition: { duration: 1.8, delay: 0.2, ease: EASE },
              })}
        >
          <HeroVisual image={image} alt={alt} />
        </motion.div>

        {/* 5. key light from the upper right */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[6%]"
          style={{ ...light, z: 30 }}
          {...fade(0.6, 2)}
        >
          <div className="hero-beam absolute inset-0" />
        </motion.div>

        {/* 6. foreground motes pass in front of the portrait */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[6%]"
          style={{ ...motes, z: 120 }}
          {...fade(1.2, 2)}
        >
          <canvas ref={moteRef} className="h-full w-full" />
        </motion.div>
      </motion.div>
    </div>
  );
}
