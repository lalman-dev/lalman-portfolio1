"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { modeHref } from "@/lib/mode";
import type { Mode } from "@/lib/mode";

type Phase = "idle" | "cover" | "reveal";

// Keep in sync with --dur-mode in globals.css
const HALF_MS = 260;

const ModeTransitionContext = createContext<((mode: Mode) => void) | null>(
  null,
);

export function useModeTransition() {
  const go = useContext(ModeTransitionContext);
  if (!go) {
    throw new Error("useModeTransition must be used within ModeTransition");
  }
  return go;
}

export function ModeTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  const busy = useRef(false);

  useEffect(() => {
    const ids = timers.current;
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);

  const go = useCallback(
    (mode: Mode) => {
      if (busy.current) return;
      const href = modeHref(mode);
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        router.push(href, { scroll: false });
        window.scrollTo(0, 0);
        return;
      }

      busy.current = true;
      setPhase("cover");
      timers.current.push(
        window.setTimeout(() => {
          router.push(href, { scroll: false });
          window.scrollTo(0, 0);
          setPhase("reveal");
          timers.current.push(
            window.setTimeout(() => {
              setPhase("idle");
              busy.current = false;
            }, HALF_MS),
          );
        }, HALF_MS),
      );
    },
    [router],
  );

  return (
    <ModeTransitionContext.Provider value={go}>
      {children}
      <div aria-hidden="true" className="mode-veil" data-phase={phase}>
        <span className="mode-veil__line" />
      </div>
    </ModeTransitionContext.Provider>
  );
}

export function ModeLink({
  to,
  className,
  children,
}: {
  to: Mode;
  className?: string;
  children: ReactNode;
}) {
  const go = useModeTransition();
  return (
    <Link
      href={modeHref(to)}
      scroll={false}
      className={className}
      onClick={(e) => {
        if (
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0
        ) {
          return; // let new-tab clicks behave normally
        }
        e.preventDefault();
        go(to);
      }}
    >
      {children}
    </Link>
  );
}
