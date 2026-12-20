"use client";

import { useState } from "react";
import type { PointerEvent } from "react";
import { portfolio } from "@/data/portfolio";
import { SKILL_LAYERS } from "@/data/labels";
import { Reveal, Stagger, StaggerItem } from "@/components/shared/Reveal";

type Focus = { kind: "skill" | "project"; id: string };

const { skills, projects } = portfolio;
// skill id -> names of the projects that use it
const USAGE = new Map<string, string[]>();
for (const p of projects) {
  for (const id of p.skills) {
    USAGE.set(id, [...(USAGE.get(id) ?? []), p.name]);
  }
}

const same = (a: Focus | null, b: Focus) =>
  a !== null && a.kind === b.kind && a.id === b.id;

function caption(active: Focus | null): string {
  if (!active) {
    return "Hover or tap a technology to see where I have used it, or a project to see what it is built with.";
  }
  if (active.kind === "skill") {
    const skill = skills.find((s) => s.id === active.id);
    const used = USAGE.get(active.id) ?? [];
    if (!skill) return "";
    return used.length > 0
      ? `${skill.name}: used in ${used.length} ${used.length === 1 ? "project" : "projects"}, ${used.join(", ")}.`
      : `${skill.name}: not tied to one of the projects above.`;
  }
  const project = projects.find((p) => p.id === active.id);
  if (!project) return "";
  const names = project.skills
    .map((id) => skills.find((s) => s.id === id)?.name)
    .filter((n): n is string => Boolean(n));
  return names.length > 0
    ? `${project.name} is built with ${names.join(", ")}.`
    : `${project.name}: stack not listed.`;
}

export function Stack() {
  const [hover, setHover] = useState<Focus | null>(null);
  const [pinned, setPinned] = useState<Focus | null>(null);
  const active = hover ?? pinned;

  const skillState = (id: string): "idle" | "lit" | "dim" => {
    if (!active) return "idle";
    if (active.kind === "skill") return active.id === id ? "lit" : "dim";
    const p = projects.find((x) => x.id === active.id);
    return p?.skills.includes(id) ? "lit" : "dim";
  };

  const projectState = (id: string): "idle" | "lit" | "dim" => {
    if (!active) return "idle";
    if (active.kind === "project") return active.id === id ? "lit" : "dim";
    const p = projects.find((x) => x.id === id);
    return p?.skills.includes(active.id) ? "lit" : "dim";
  };

  const tone = {
    idle: "text-ivory/85",
    lit: "text-gold",
    dim: "text-ivory/20",
  } as const;

  const enter = (f: Focus) => (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") setHover(f);
  };

  const toggle = (f: Focus) => setPinned((cur) => (same(cur, f) ? null : f));

  return (
    <div className="mt-8" onPointerLeave={() => setHover(null)}>
      <p className="max-w-xl text-ivory-dim">
        Grouped by where each technology sits in an application. The number
        beside a technology is how many of my projects use it.
      </p>

      <Reveal className="mt-14">
        <p className="eyebrow">Projects</p>
        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
          {projects.map((p) => {
            const f: Focus = { kind: "project", id: p.id };
            const state = projectState(p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={same(pinned, f)}
                  onPointerEnter={enter(f)}
                  onFocus={() => setHover(f)}
                  onBlur={() => setHover(null)}
                  onClick={() => toggle(f)}
                  className={`group relative py-1 font-display text-xl transition-colors duration-[var(--dur-fast)] sm:text-2xl ${tone[state]}`}
                >
                  {p.name}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${
                      state === "lit" ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </Reveal>

      <div className="mt-14">
        {SKILL_LAYERS.map((layer, i) => {
          const items = skills.filter((s) => s.group === layer.group);
          return (
            <Reveal
              key={layer.group}
              delay={i * 0.05}
              className="grid gap-x-8 gap-y-4 border-t border-line py-8 md:grid-cols-[10rem_1fr]"
            >
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-gold">
                <span className="text-ivory/60">
                  {String(i + 1).padStart(2, "0")}
                </span>{" "}
                {layer.label}
              </p>
              <Stagger
                as="ul"
                className="flex flex-wrap gap-x-8 gap-y-3"
                gap={0.05}
                delay={0.15}
              >
                {items.map((s) => {
                  const f: Focus = { kind: "skill", id: s.id };
                  const used = USAGE.get(s.id)?.length ?? 0;
                  return (
                    <StaggerItem as="li" key={s.id}>
                      <button
                        type="button"
                        aria-pressed={same(pinned, f)}
                        onPointerEnter={enter(f)}
                        onFocus={() => setHover(f)}
                        onBlur={() => setHover(null)}
                        onClick={() => toggle(f)}
                        className={`relative font-display text-2xl transition-colors duration-[var(--dur-fast)] sm:text-3xl ${tone[skillState(s.id)]}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${
                            skillState(s.id) === "lit"
                              ? "scale-x-100"
                              : "scale-x-0"
                          }`}
                        />
                        {s.name}
                        {used > 0 && (
                          <>
                            <sup
                              aria-hidden="true"
                              className="ml-1 font-mono text-[0.6rem] text-gold/70"
                            >
                              {used}
                            </sup>
                            <span className="sr-only">
                              , used in {used}{" "}
                              {used === 1 ? "project" : "projects"}
                            </span>
                          </>
                        )}
                      </button>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-6 flex min-h-14 items-start justify-between gap-6 border-t border-line pt-6">
        <p aria-live="polite" className="max-w-2xl text-sm text-ivory-dim">
          {caption(active)}
        </p>
        {pinned && (
          <button
            type="button"
            onClick={() => setPinned(null)}
            className="shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ivory-dim transition-colors hover:text-gold"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
