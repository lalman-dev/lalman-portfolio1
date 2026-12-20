"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "0px 0px -10% 0px" } as const;

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      {...(reduce
        ? {}
        : {
            initial: { opacity: 0, y: 20 },
            whileInView: { opacity: 1, y: 0 },
            viewport: VIEWPORT,
            transition: { duration: 0.8, delay, ease: EASE },
          })}
    >
      {children}
    </motion.div>
  );
}

/** Slides content up from behind a clipping edge. Use for headings. */
export function MaskReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  return (
    <div
      className={`overflow-hidden py-[0.08em] -my-[0.08em] ${className ?? ""}`}
    >
      <motion.div
        initial={{ y: "105%" }}
        whileInView={{ y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 1, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Fine gold divider that draws from the left. */
export function GoldRule({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      aria-hidden="true"
      className={`block h-px origin-left bg-gold ${className ?? ""}`}
      {...(reduce
        ? {}
        : {
            initial: { scaleX: 0 },
            whileInView: { scaleX: 1 },
            viewport: VIEWPORT,
            transition: { duration: 1.1, delay, ease: EASE },
          })}
    />
  );
}

type Tag = "div" | "ul" | "ol" | "li";

/** Group wrapper: children marked with StaggerItem enter in sequence. */
export function Stagger({
  children,
  className,
  as = "div",
  gap = 0.09,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  as?: Tag;
  gap?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  const El = motion[as] as typeof motion.div;
  return (
    <El
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: gap, delayChildren: delay } },
      }}
    >
      {children}
    </El>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: Tag;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  const El = motion[as] as typeof motion.div;
  return (
    <El
      className={className}
      variants={{
        hidden: { opacity: 0, y: 16 },
        show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
      }}
    >
      {children}
    </El>
  );
}
