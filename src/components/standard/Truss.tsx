"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SPANS = 8;
const X0 = 40;
const STEP = 40;
const DECK = 430;
const RISE = 250;
const EASE = [0.22, 1, 0.36, 1] as const;

const arch = Array.from({ length: SPANS + 1 }, (_, i) => ({
  x: X0 + STEP * i,
  y: DECK - RISE * Math.sin((Math.PI * i) / SPANS),
}));

const archPath = arch
  .map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y.toFixed(1)}`)
  .join(" ");

const hangers = arch
  .slice(1, -1)
  .map((p) => `M${p.x} ${p.y.toFixed(1)} V${DECK}`);

const diagonals = Array.from({ length: SPANS }, (_, i) => {
  const a = arch[i];
  const b = arch[i + 1];
  return i % 2 === 0
    ? `M${a.x} ${a.y.toFixed(1)} L${b.x} ${DECK}`
    : `M${b.x} ${b.y.toFixed(1)} L${a.x} ${DECK}`;
});

const ground = [
  `M${X0} ${DECK} H${X0 + STEP * SPANS}`,
  `M${X0} ${DECK} V470`,
  `M${X0 + STEP * SPANS} ${DECK} V470`,
  "M10 470 H390",
];

export function Truss() {
  const reduce = useReducedMotion();

  const draw = (delay: number, opacity: number, width: number) => ({
    d: undefined as never,
    className: "text-gold",
    stroke: "currentColor",
    strokeWidth: width,
    strokeLinecap: "round" as const,
    fill: "none",
    vectorEffect: "non-scaling-stroke" as const,
    ...(reduce
      ? { style: { opacity } }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity },
          transition: { duration: 1.4, delay, ease: EASE },
        }),
  });

  return (
    <svg
      viewBox="0 0 400 500"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      {ground.map((d, i) => (
        <motion.path key={`g${i}`} {...draw(0.3, 0.5, 1)} d={d} />
      ))}
      {diagonals.map((d, i) => (
        <motion.path key={`d${i}`} {...draw(0.6 + i * 0.05, 0.45, 1)} d={d} />
      ))}
      {hangers.map((d, i) => (
        <motion.path key={`h${i}`} {...draw(0.7 + i * 0.05, 0.4, 1)} d={d} />
      ))}
      <motion.path {...draw(0.4, 1, 1.5)} d={archPath} />
      {arch.map((p, i) => (
        <motion.circle
          key={`n${i}`}
          cx={p.x}
          cy={p.y}
          r={3}
          className="fill-gold"
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, scale: 0 },
                animate: { opacity: 1, scale: 1 },
                transition: {
                  duration: 0.5,
                  delay: 1.5 + i * 0.06,
                  ease: EASE,
                },
              })}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
    </svg>
  );
}
