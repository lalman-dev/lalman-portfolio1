"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { Truss } from "./Truss";

export function HeroVisual({ image, alt }: { image?: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // Cursor light. Listens on window because the text layer sits above this one.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        el.style.setProperty("--lit", inside ? "1" : "0");
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ "--mx": "60%", "--my": "35%", "--lit": "0" } as CSSProperties}
      className="absolute right-0 top-0 aspect-[4/5] h-[64dvh] lg:bottom-0 lg:h-auto"
      {...(image
        ? { role: "img", "aria-label": alt }
        : { "aria-hidden": true })}
    >
      <div className="fade-x absolute inset-0">
        <div className="fade-y absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgba(184,155,94,0.16),transparent_60%)]" />

          {image ? (
            <Image
              src={image}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 80vw"
              className="object-cover object-[60%_20%]"
            />
          ) : (
            <Truss />
          )}

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(340px_circle_at_var(--mx)_var(--my),rgba(184,155,94,0.12),transparent_70%)] opacity-[var(--lit)] transition-opacity duration-[var(--dur-base)]" />

          <div aria-hidden="true" className="scan" />
        </div>
      </div>
    </div>
  );
}
