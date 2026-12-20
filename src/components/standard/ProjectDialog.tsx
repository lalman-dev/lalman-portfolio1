"use client";

import { useEffect, useRef } from "react";
import { PROJECT_STATUS_LABEL, getProjectSkills } from "@/data/portfolio";
import type { Project } from "@/data/types";

const linkClass =
  "border border-line px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors duration-[var(--dur-fast)] hover:border-gold";

function Block({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-10">
      <h3 className="eyebrow">{label}</h3>
      <div className="mt-3 text-ivory/80">{children}</div>
    </div>
  );
}

export function ProjectDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [project]);

  const skills = project ? getProjectSkills(project) : [];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      aria-labelledby="project-dialog-title"
      className="project-dialog m-auto max-h-[88dvh] w-[min(920px,92vw)] overflow-y-auto border border-line bg-charcoal p-0 text-ivory backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      {project && (
        <div className="p-8 sm:p-12">
          <div className="flex items-start justify-between gap-6">
            <p className="eyebrow">
              {PROJECT_STATUS_LABEL[project.status]} / {project.category}
            </p>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ivory-dim transition-colors hover:text-gold"
            >
              Close
            </button>
          </div>

          <h2
            id="project-dialog-title"
            className="display mt-6 text-5xl sm:text-6xl"
          >
            {project.name}
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-ivory-dim">
            {project.summary}
          </p>

          {project.role && (
            <Block label="Role">
              <p>{project.role}</p>
            </Block>
          )}

          <Block label="The problem">
            <p>{project.details.problem}</p>
          </Block>

          <Block label="Approach">
            <p>{project.details.approach}</p>
          </Block>

          {project.details.decisions.length > 0 && (
            <Block label="Decisions">
              <ul className="space-y-3">
                {project.details.decisions.map((d) => (
                  <li key={d} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[0.7em] h-px w-4 shrink-0 bg-gold"
                    />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {project.details.challenges &&
            project.details.challenges.length > 0 && (
              <Block label="Along the way">
                <ul className="space-y-3">
                  {project.details.challenges.map((c) => (
                    <li key={c} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.7em] h-px w-4 shrink-0 bg-gold"
                      />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </Block>
            )}

          {skills.length > 0 && (
            <Block label="Built with">
              <p className="font-mono text-sm text-ivory-dim">
                {skills.map((s) => s.name).join("  ·  ")}
              </p>
            </Block>
          )}

          {project.lighthouse && (
            <Block label="Lighthouse">
              <p className="font-mono text-sm text-ivory-dim">
                {[
                  `${project.lighthouse.performance} Performance`,
                  `${project.lighthouse.accessibility} Accessibility`,
                  `${project.lighthouse.bestPractices} Best Practices`,
                  `${project.lighthouse.seo} SEO`,
                  ...(project.lighthouse.agenticBrowsing
                    ? [`${project.lighthouse.agenticBrowsing} Agentic Browsing`]
                    : []),
                ].join(" · ")}
              </p>
            </Block>
          )}

          {(project.liveUrl || project.githubUrl) && (
            <div className="mt-12 flex flex-wrap gap-4">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} bg-gold text-obsidian hover:bg-ivory`}
                >
                  Visit live site
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Source on GitHub
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
