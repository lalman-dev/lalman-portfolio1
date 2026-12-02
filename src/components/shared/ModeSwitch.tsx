import type { Mode } from "@/lib/mode";
import { ModeLink } from "./ModeTransition";

const OPTIONS: { mode: Mode; label: string }[] = [
  { mode: "standard", label: "Standard" },
  { mode: "developer", label: "Developer" },
];

export function ModeSwitch({ current }: { current: Mode }) {
  return (
    <div
      role="group"
      aria-label="Experience mode"
      className="flex items-center rounded-full border border-line p-0.5 font-mono text-[0.68rem] uppercase tracking-[0.18em]"
    >
      {OPTIONS.map(({ mode, label }) =>
        mode === current ? (
          <span
            key={mode}
            aria-current="true"
            className="rounded-full bg-gold px-3 py-1.5 text-obsidian"
          >
            {label}
          </span>
        ) : (
          <ModeLink
            key={mode}
            to={mode}
            className="rounded-full px-3 py-1.5 text-ivory-dim transition-colors duration-[var(--dur-fast)] hover:text-ivory"
          >
            {label}
          </ModeLink>
        ),
      )}
    </div>
  );
}
