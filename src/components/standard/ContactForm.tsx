"use client";

import { useCallback, useRef, useState } from "react";
import type { FormEvent } from "react";
import { portfolio } from "@/data/portfolio";
import {
  CONTACT_LIMITS,
  validateContact,
  type ContactErrors,
  type ContactInput,
} from "@/lib/contact";
import { Toast, type ToastData } from "./Toast";

type Status = "idle" | "sending";

const fieldClass =
  "peer block w-full border-b border-line bg-transparent py-3 text-lg text-ivory outline-none transition-colors duration-[var(--dur-fast)] placeholder:text-ivory/25 focus:border-transparent";

const labelClass =
  "block font-mono text-[0.68rem] uppercase tracking-[0.22em] text-gold";

const errorClass = "mt-2 font-mono text-[0.68rem] text-[#d4806c]";

function FocusLine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] peer-focus:scale-x-100 motion-reduce:transition-none"
    />
  );
}

export function ContactForm() {
  const email = portfolio.profile.email;
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [length, setLength] = useState(0);
  const [toast, setToast] = useState<ToastData | null>(null);
  const busy = useRef(false);
  const dismiss = useCallback(() => setToast(null), []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const input: ContactInput = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };

    const found = validateContact(input);
    setErrors(found);
    const first = (["name", "email", "message"] as const).find((k) => found[k]);
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    busy.current = true;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          website: String(data.get("website") ?? ""),
        }),
      });
      const body: { ok?: boolean } | null = await res.json().catch(() => null);
      if (!res.ok || body?.ok !== true) throw new Error(String(res.status));
      form.reset();
      setLength(0);
      setToast({ id: Date.now(), kind: "success" });
    } catch {
      setToast({ id: Date.now(), kind: "error" });
    } finally {
      busy.current = false;
      setStatus("idle");
    }
  }

  return (
    <>
      <form
        onSubmit={onSubmit}
        noValidate
        aria-label="Contact form"
        className="max-w-xl space-y-9"
      >
        <div>
          <label htmlFor="cf-name" className={labelClass}>
            Name
          </label>
          <div className="relative">
            <input
              id="cf-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={CONTACT_LIMITS.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "cf-name-error" : undefined}
              className={fieldClass}
            />
            <FocusLine />
          </div>
          {errors.name && (
            <p id="cf-name-error" className={errorClass}>
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="cf-email" className={labelClass}>
            Email
          </label>
          <div className="relative">
            <input
              id="cf-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={CONTACT_LIMITS.email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "cf-email-error" : undefined}
              className={fieldClass}
            />
            <FocusLine />
          </div>
          {errors.email && (
            <p id="cf-email-error" className={errorClass}>
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="cf-message" className={labelClass}>
            Message
          </label>
          <div className="relative">
            <textarea
              id="cf-message"
              name="message"
              rows={4}
              maxLength={CONTACT_LIMITS.message}
              onChange={(e) => setLength(e.target.value.length)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "cf-message-error" : undefined}
              className={`${fieldClass} resize-none`}
            />
            <FocusLine />
          </div>
          <div className="mt-2 flex justify-between gap-4">
            {errors.message ? (
              <p id="cf-message-error" className={errorClass}>
                {errors.message}
              </p>
            ) : (
              <span />
            )}
            <p
              aria-hidden="true"
              className="font-mono text-[0.62rem] text-ivory/60"
            >
              {length}/{CONTACT_LIMITS.message}
            </p>
          </div>
        </div>

        {/* Honeypot: hidden from people and assistive tech */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="cf-website">Website</label>
          <input
            id="cf-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <button
            type="submit"
            disabled={status === "sending"}
            aria-busy={status === "sending"}
            className="inline-flex items-center gap-3 bg-gold px-8 py-4 font-mono text-xs uppercase tracking-[0.18em] text-obsidian transition-[colors,transform] duration-[var(--dur-fast)] hover:bg-ivory active:scale-[0.97] disabled:opacity-60"
          >
            {status === "sending" && (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="animate-spin motion-reduce:animate-none"
              >
                <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round" />
              </svg>
            )}
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>
      <Toast toast={toast} email={email} onDismiss={dismiss} />
    </>
  );
}
