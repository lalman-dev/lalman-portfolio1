"use client";

import { Fragment } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function ReducedMotionBoundary({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return <Fragment key={reduce ? "reduced" : "full"}>{children}</Fragment>;
}
