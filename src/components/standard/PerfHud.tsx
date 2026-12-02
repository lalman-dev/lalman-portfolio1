"use client";

import { useEffect, useState } from "react";

interface LayoutShiftEntry extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

export function PerfHud() {
  const [lcp, setLcp] = useState<number | null>(null);
  const [cls, setCls] = useState(0);
  const [viewport, setViewport] = useState("");

  useEffect(() => {
    const update = () =>
      setViewport(`${window.innerWidth}×${window.innerHeight}`);
    update();
    window.addEventListener("resize", update);

    const observers: PerformanceObserver[] = [];
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const latest = entries[entries.length - 1];
        if (latest) setLcp(latest.startTime);
      });
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
      observers.push(lcpObserver);

      let total = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as LayoutShiftEntry[]) {
          if (!entry.hadRecentInput) total += entry.value;
        }
        setCls(total);
      });
      clsObserver.observe({ type: "layout-shift", buffered: true });
      observers.push(clsObserver);
    } catch {
      // Browser without these entry types: the HUD just shows placeholders.
    }

    return () => {
      window.removeEventListener("resize", update);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  return (
    <p
      aria-hidden="true"
      title="Measured live in your browser"
      className="font-mono text-[0.62rem] tracking-[0.12em] text-ivory/40"
    >
      LCP {lcp === null ? "…" : `${(lcp / 1000).toFixed(2)}s`}
      {"  ·  "}CLS {cls.toFixed(3)}
      {viewport && `  ·  ${viewport}`}
    </p>
  );
}
