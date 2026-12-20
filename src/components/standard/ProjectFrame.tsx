import Image from "next/image";
import type { Project } from "@/data/types";

function hostOf(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** Fills its parent. The parent decides the aspect ratio. */
export function ProjectFrame({
  project,
  sizes,
  active = true,
}: {
  project: Project;
  sizes: string;
  /** Inactive frames sit slightly zoomed and settle when they become active. */
  active?: boolean;
}) {
  const host = hostOf(project.liveUrl);

  return (
    <div className="group/frame relative flex h-full w-full flex-col overflow-hidden border border-line bg-charcoal">
      <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-line px-3">
        <span className="h-1.5 w-1.5 rounded-full bg-line" />
        <span className="h-1.5 w-1.5 rounded-full bg-line" />
        <span className="h-1.5 w-1.5 rounded-full bg-line" />
        {host && (
          <span className="ml-3 truncate font-mono text-[0.6rem] tracking-wide text-ivory/60">
            {host}
          </span>
        )}
      </div>

      <div className="relative flex-1">
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} screenshot`}
            fill
            sizes={sizes}
            className={`object-cover object-top transition-transform duration-[1400ms] ease-[var(--ease-out)] motion-reduce:transition-none ${
              active
                ? "scale-100 group-hover/frame:scale-[1.04]"
                : "scale-[1.07]"
            }`}
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_40%,rgba(184,155,94,0.10),transparent)]" />
            <span className="display absolute inset-0 flex items-center justify-center text-7xl text-gold/70 sm:text-8xl">
              {initials(project.name)}
            </span>
            <span className="absolute bottom-3 left-4 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ivory/60">
              {project.category}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
