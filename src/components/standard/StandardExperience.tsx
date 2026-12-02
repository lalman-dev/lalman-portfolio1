import { About } from "./About";
import { ExperienceSection } from "./ExperienceSection";
import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { SectionShell } from "./SectionShell";
import { Stack } from "./Stack";
import { Work } from "./Work";
import { SECTIONS } from "./sections";

const index = (id: string) =>
  String(SECTIONS.findIndex((s) => s.id === id) + 1).padStart(2, "0");

const BUILT = ["work", "about", "stack", "experience"];
const REMAINING = SECTIONS.filter((s) => !BUILT.includes(s.id));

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

        <SectionShell id="work" index={index("work")} title="Selected Work">
          <Work />
        </SectionShell>

        <SectionShell id="about" index={index("about")} title="About">
          <About />
        </SectionShell>

        <SectionShell id="stack" index={index("stack")} title="Stack">
          <Stack />
        </SectionShell>

        <SectionShell
          id="experience"
          index={index("experience")}
          title="Experience"
        >
          <ExperienceSection />
        </SectionShell>

        {REMAINING.map((s) => (
          <SectionShell
            key={s.id}
            id={s.id}
            index={index(s.id)}
            title={s.label}
          >
            <p className="mt-8 text-ivory-dim">Coming next.</p>
          </SectionShell>
        ))}
      </main>
    </div>
  );
}
