"use client";

import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const FOCUSABLE =
  'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Mobile bottom sheet. Positioned inside the (visual-viewport sized) root, so the keyboard never covers it. */
export function GuideSheet({
  open,
  onClose,
  title = "Command guide",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = sheetRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div key="sheet" className="absolute inset-0 z-50 lg:hidden">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />

          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="absolute inset-x-0 bottom-0 flex max-h-[85%] flex-col rounded-t-2xl border-x border-t border-dev-line bg-dev-panel font-ui text-dev-fg shadow-[0_-20px_60px_rgba(0,0,0,0.6)]"
            initial={{ y: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            transition={{ duration: 0.4, ease: EASE }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 600) onClose();
            }}
          >
            <div className="flex shrink-0 items-center border-b border-dev-line">
              <div
                onPointerDown={(e) => drag.start(e)}
                className="flex-1 touch-none px-5 pb-3 pt-2"
              >
                <span
                  aria-hidden="true"
                  className="mx-auto mb-3 block h-1 w-9 rounded-full bg-dev-line"
                />
                <p className="text-sm text-dev-bright">{title}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="mr-2 min-h-11 px-4 text-sm text-dev-accent"
              >
                Done
              </button>
            </div>

            <div className="dev-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
