"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { portfolio } from "@/data/portfolio";
import {
  CONTACT_LIMITS,
  validateContact,
  type ContactErrors,
  type ContactInput,
} from "@/lib/contact";

type Status = "idle" | "sending" | "sent" | "error";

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

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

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
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setLength(0);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="max-w-xl border-t border-gold/60 pt-8">
        <p className="display text-4xl sm:text-5xl">
          Message sent<span className="text-gold">.</span>
        </p>
        <p className="mt-4 text-ivory-dim">
          Thanks. I will reply to the email address you gave.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-8 border-b border-gold/50 pb-1 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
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
            className="font-mono text-[0.62rem] text-ivory/30"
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
          className="bg-gold px-8 py-4 font-mono text-xs uppercase tracking-[0.18em] text-obsidian transition-colors duration-[var(--dur-fast)] hover:bg-ivory disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>

        <p role="status" className="text-sm text-ivory-dim">
          {status === "error" && (
            <>
              Could not send that right now. Please email me at{" "}
              <a
                href={`mailto:${email}`}
                className="text-gold underline underline-offset-4"
              >
                {email}
              </a>
              .
            </>
          )}
        </p>
      </div>
    </form>
  );
}
