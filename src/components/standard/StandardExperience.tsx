import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { SectionShell } from "./SectionShell";
import { SECTIONS } from "./sections";

export function StandardExperience() {
  return (
    <div className="standard-root min-h-dvh bg-obsidian text-ivory">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--z-veil)] focus:bg-gold focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to content
      </a>
      <Nav />

      <main id="main">
        <Hero />

        {SECTIONS.map((s, i) => (
          <SectionShell
            key={s.id}
            id={s.id}
            index={String(i + 1).padStart(2, "0")}
            title={s.label}
          >
            <p className="mt-8 text-ivory-dim">Coming next.</p>
          </SectionShell>
        ))}
      </main>
    </div>
  );
}
