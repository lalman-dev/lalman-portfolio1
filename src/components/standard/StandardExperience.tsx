import { ReducedMotionBoundary } from "@/components/shared/ReducedMotionBoundary";
import { About } from "./About";
import { ConsoleGreeting } from "./ConsoleGreeting";
import { ContactSection } from "./ContactSection";
import { ExperienceSection } from "./ExperienceSection";
import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { SectionShell } from "./SectionShell";
import { Stack } from "./Stack";
import { Work } from "./Work";
import { SECTIONS } from "./sections";

const index = (id: string) =>
  String(SECTIONS.findIndex((s) => s.id === id) + 1).padStart(2, "0");

export function StandardExperience() {
  return (
    <ReducedMotionBoundary>
      <div className="standard-root min-h-dvh bg-obsidian text-ivory">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--z-veil)] focus:bg-gold focus:px-4 focus:py-2 focus:text-obsidian"
        >
          Skip to content
        </a>
        <ConsoleGreeting />
        <Nav />

        <main id="main">
          <Hero />

          <SectionShell
            id="work"
            index={index("work")}
            title="Selected Work"
            tag="SelectedWork"
          >
            <Work />
          </SectionShell>

          <SectionShell
            id="about"
            index={index("about")}
            title="About"
            tag="About"
          >
            <About />
          </SectionShell>

          <SectionShell
            id="stack"
            index={index("stack")}
            title="Stack"
            tag="Stack"
          >
            <Stack />
          </SectionShell>

          <SectionShell
            id="experience"
            index={index("experience")}
            title="Experience"
            tag="Experience"
          >
            <ExperienceSection />
          </SectionShell>

          <ContactSection index={index("contact")} />
        </main>
      </div>
    </ReducedMotionBoundary>
  );
}
