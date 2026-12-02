"use client";

import { portfolio } from "@/data/portfolio";
import { ModeLink } from "@/components/shared/ModeTransition";

export function DeveloperExperience() {
  const { projects, commands, skills } = portfolio;

  return (
    <main className="min-h-dvh bg-dev-bg px-6 py-12 font-mono text-sm text-dev-fg sm:px-12">
      <p className="text-dev-accent">lalman@portfolio:~$ ./start</p>
      <p className="mt-4 text-dev-fg/70">
        Developer mode / placeholder. Reading the same data as Standard:
      </p>
      <ul className="mt-4 space-y-1 text-dev-fg/80">
        <li>{projects.length} projects</li>
        <li>{skills.length} skills</li>
        <li>{commands.length} commands registered</li>
      </ul>

      <ModeLink
        to="standard"
        className="mt-12 inline-block text-dev-accent underline-offset-4 hover:underline"
      >
        ← Back to Standard Mode
      </ModeLink>
    </main>
  );
}
