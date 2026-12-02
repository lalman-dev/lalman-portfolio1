"use client";

import { motion, useReducedMotion } from "framer-motion";
import { portfolio } from "@/data/portfolio";
import { formatPeriod } from "@/lib/format";
import { Reveal } from "@/components/shared/Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

interface TimelineNode {
  id: string;
  label: string;
  title: string;
  detail?: string;
  when: string;
  current: boolean;
}

function buildTimeline(): TimelineNode[] {
  const { education, experience } = portfolio;

  const school: TimelineNode[] = education.map((e) => ({
    id: e.id,
    label: "Education",
    title: e.degree,
    detail: e.institution,
    when: e.year ?? "",
    current: false,
  }));

  const work: TimelineNode[] = [...experience]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((x) => ({
      id: x.id,
      label: x.kind === "engineering" ? "Engineering" : "Business",
      title: x.role,
      detail: x.organization,
      when: formatPeriod(x.start, x.end),
      current: x.end === "present",
    }));

  return [...school, ...work];
}

const TIMELINE = buildTimeline();

export function About() {
  const { about } = portfolio;
  const reduce = useReducedMotion();
  const [lead, ...rest] = about.story;

  return (
    <div className="mt-16">
      <Reveal>
        <p className="display max-w-5xl text-3xl leading-[1.15] sm:text-5xl">
          {lead}
        </p>
      </Reveal>

      <div className="mt-20 grid gap-16 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6 lg:col-start-1">
          {rest.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p className="max-w-prose text-lg leading-relaxed text-ivory-dim">
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>

        <aside
          aria-label="Timeline"
          className="relative lg:col-span-5 lg:col-start-8"
        >
          <motion.span
            aria-hidden="true"
            className="absolute bottom-2 left-[5px] top-2 w-px origin-top bg-gradient-to-b from-gold via-gold/50 to-line"
            {...(reduce
              ? {}
              : {
                  initial: { scaleY: 0 },
                  whileInView: { scaleY: 1 },
                  viewport: { once: true, margin: "0px 0px -20% 0px" },
                  transition: { duration: 1.4, ease: EASE },
                })}
          />

          <ol className="space-y-12">
            {TIMELINE.map((node, i) => (
              <Reveal key={node.id} delay={i * 0.1}>
                <li className="relative pl-10">
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border border-gold ${
                      node.current ? "bg-gold" : "bg-obsidian"
                    }`}
                  />
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-gold">
                    {node.label}
                    {node.when && (
                      <span className="text-ivory-dim"> / {node.when}</span>
                    )}
                  </p>
                  <p className="display mt-2 text-2xl">{node.title}</p>
                  {node.detail && (
                    <p className="mt-1 text-sm text-ivory-dim">{node.detail}</p>
                  )}
                </li>
              </Reveal>
            ))}
          </ol>
        </aside>
      </div>

      <div className="mt-24">
        <p className="eyebrow">How I work</p>
        <ol className="mt-8 grid gap-10 md:grid-cols-3">
          {about.approach.map((line, i) => (
            <Reveal key={line} delay={i * 0.1}>
              <li className="border-t border-line pt-6">
                <span className="font-mono text-xs text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-4 text-ivory/80">{line}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  );
}
