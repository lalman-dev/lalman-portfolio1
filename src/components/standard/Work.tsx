"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import {
  PROJECT_STATUS_LABEL,
  getProjectSkills,
  portfolio,
} from "@/data/portfolio";
import type { Project } from "@/data/types";
import { ProjectDialog } from "./ProjectDialog";
import { ProjectFrame } from "./ProjectFrame";

const EASE = [0.22, 1, 0.36, 1] as const;

const featured = portfolio.projects.filter((p) => p.featured);
const more = portfolio.projects.filter((p) => !p.featured);
const ordered = [...featured, ...more];

function ProjectRow({
  project,
  number,
  big,
  active,
  onActivate,
  onOpen,
}: {
  project: Project;
  number: string;
  big: boolean;
  active: boolean;
  onActivate: () => void;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion();
  const skills = getProjectSkills(project)
    .slice(0, 4)
    .map((s) => s.name);

  return (
    <motion.li
      className="relative border-t border-line py-8 sm:py-10"
      onPointerEnter={onActivate}
      onFocus={onActivate}
      {...(reduce
        ? {}
        : {
            initial: { opacity: 0, y: 24 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, margin: "0px 0px -10% 0px" },
            transition: { duration: 0.8, ease: EASE },
          })}
    >
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-[4rem_1fr]">
        <span className="font-mono text-xs text-gold">{number}</span>

        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-ivory-dim">
            {PROJECT_STATUS_LABEL[project.status]} / {project.category}
          </p>

          <h3
            className={`display mt-3 transition-colors duration-[var(--dur-base)] ${
              big ? "text-4xl sm:text-6xl" : "text-3xl sm:text-4xl"
            } ${active ? "text-ivory" : "text-ivory/55"}`}
          >
            <button
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className="text-left after:absolute after:inset-0"
            >
              {project.name}
              <span className="sr-only">, open case study</span>
            </button>
          </h3>

          <p className="mt-4 max-w-xl text-ivory-dim">{project.summary}</p>

          {skills.length > 0 && (
            <p className="mt-4 font-mono text-xs text-ivory/40">
              {skills.join("  ·  ")}
            </p>
          )}

          <div
            className="mt-6 aspect-[16/10] max-w-md lg:hidden"
            aria-hidden="true"
          >
            <ProjectFrame
              project={project}
              sizes="(min-width: 1024px) 0px, 90vw"
            />
          </div>

          <p
            aria-hidden="true"
            className={`mt-6 font-mono text-[0.68rem] uppercase tracking-[0.2em] transition-colors duration-[var(--dur-base)] ${
              active ? "text-gold" : "text-ivory/40"
            }`}
          >
            Case study →
          </p>
        </div>
      </div>
    </motion.li>
  );
}

export function Work() {
  const [activeId, setActiveId] = useState(ordered[0]?.id ?? "");
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = ordered.find((p) => p.id === openId) ?? null;

  return (
    <>
      <p className="mt-8 max-w-xl text-ivory-dim">
        {portfolio.projects.length} projects. Each one is labelled by how it
        came to be: personal, client work or an assignment.
      </p>

      <div className="mt-16 grid gap-16 lg:grid-cols-12">
        <ol className="lg:col-span-7">
          {ordered.map((project, i) => (
            <div key={project.id} className="contents">
              {i === featured.length && more.length > 0 && (
                <li
                  aria-hidden="true"
                  className="border-t border-line pb-2 pt-14 font-mono text-[0.68rem] uppercase tracking-[0.28em] text-gold"
                >
                  More work
                </li>
              )}
              <ProjectRow
                project={project}
                number={String(i + 1).padStart(2, "0")}
                big={project.featured}
                active={project.id === activeId}
                onActivate={() => setActiveId(project.id)}
                onOpen={() => setOpenId(project.id)}
              />
            </div>
          ))}
        </ol>

        <div className="hidden lg:col-span-5 lg:block" aria-hidden="true">
          <div className="sticky top-28">
            <div className="relative aspect-[16/10]">
              {ordered.map((project) => (
                <div
                  key={project.id}
                  className={`absolute inset-0 transition-opacity duration-[var(--dur-base)] motion-reduce:transition-none ${
                    project.id === activeId ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <ProjectFrame project={project} sizes="40vw" />
                </div>
              ))}
            </div>
            <p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-ivory/35">
              Hover a project to preview. Click for the case study.
            </p>
          </div>
        </div>
      </div>

      <ProjectDialog project={opened} onClose={() => setOpenId(null)} />
    </>
  );
}
