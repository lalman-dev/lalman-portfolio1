"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useEffect } from "react";

export interface ToastData {
  id: number;
  kind: "success" | "error";
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Toast({
  toast,
  email,
  onDismiss,
  duration = 7000,
}: {
  toast: ToastData | null;
  email: string;
  onDismiss: () => void;
  duration?: number;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(t);
  }, [toast, onDismiss, duration]);

  const ok = toast?.kind === "success";

  return (
    <div
      role={toast?.kind === "error" ? "alert" : "status"}
      aria-live={toast?.kind === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[60] flex justify-center sm:inset-x-auto sm:right-8 sm:justify-end"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8 }}
            transition={{ duration: 0.45, ease: EASE }}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-4 border bg-charcoal px-5 py-4 shadow-[0_12px_40px_rgba(0,0,0,0.55)] ${
              ok ? "border-gold/60" : "border-[#d4806c]/60"
            }`}
          >
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                ok ? "bg-gold text-obsidian" : "bg-[#d4806c] text-obsidian"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {ok ? (
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                ) : (
                  <path d="M12 6v7M12 17.5v.5" />
                )}
              </svg>
            </span>

            <p className="flex-1 text-sm leading-relaxed text-ivory">
              {ok ? (
                "Message sent successfully. Thank you for reaching out. I'll get back to you as soon as possible."
              ) : (
                <>
                  {
                    "Message couldn't be sent. Please try again or contact me directly by "
                  }
                  <a
                    href={`mailto:${email}`}
                    className="text-gold underline underline-offset-4"
                  >
                    email
                  </a>
                  .
                </>
              )}
            </p>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="-mr-1 -mt-1 shrink-0 p-1 font-mono text-lg leading-none text-ivory-dim transition-colors hover:text-gold"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
