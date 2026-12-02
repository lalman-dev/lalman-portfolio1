"use client";

import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Clipboard blocked (permissions, insecure context): fall back to a mail draft.
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy email address ${email}`}
        className="group block max-w-full text-left"
      >
        <span className="display block break-words text-[clamp(1.7rem,5.6vw,4.5rem)] leading-[1.05] transition-colors duration-[var(--dur-base)] group-hover:text-gold">
          {email}
        </span>
        <span
          aria-hidden="true"
          className="mt-3 block h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
        />
      </button>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.68rem] uppercase tracking-[0.2em]">
        <span role="status" aria-live="polite" className="text-gold">
          {copied ? "Copied to clipboard" : "Click to copy"}
        </span>
        <a
          href={`mailto:${email}`}
          className="text-ivory-dim transition-colors duration-[var(--dur-fast)] hover:text-ivory"
        >
          Open in mail app →
        </a>
      </div>
    </div>
  );
}
