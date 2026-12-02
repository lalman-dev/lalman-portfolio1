"use client";

import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { ModeSwitch } from "@/components/shared/ModeSwitch";
import { useActiveSection } from "@/hooks/useActiveSection";
import { SECTIONS, SECTION_IDS } from "./sections";

export function Nav() {
  const active = useActiveSection(SECTION_IDS);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[var(--z-nav)] border-b transition-colors duration-[var(--dur-base)] ${
        scrolled || open
          ? "border-line bg-obsidian/85 backdrop-blur-sm"
          : "border-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 sm:px-12"
      >
        <a
          href="#top"
          className="font-mono text-xs uppercase tracking-[0.32em] text-ivory"
        >
          Lalman
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {SECTIONS.map((s, i) => {
            const isActive = active === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`group relative flex items-baseline gap-2 py-2 text-sm transition-colors duration-[var(--dur-fast)] ${
                    isActive ? "text-ivory" : "text-ivory-dim hover:text-ivory"
                  }`}
                >
                  <span className="font-mono text-[0.6rem] text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <ModeSwitch current="standard" />
          <button
            type="button"
            className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ivory-dim md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      <motion.span
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-gold"
      />
      {open && (
        <ul
          id="mobile-menu"
          className="border-t border-line px-6 pb-6 pt-2 md:hidden"
        >
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-3 py-3 text-lg text-ivory"
              >
                <span className="font-mono text-xs text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
