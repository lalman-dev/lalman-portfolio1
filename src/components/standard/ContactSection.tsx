"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { portfolio } from "@/data/portfolio";
import { ModeLink } from "@/components/shared/ModeTransition";
import { Reveal } from "@/components/shared/Reveal";
import { CopyEmail } from "./CopyEmail";
import { ContactForm } from "./ContactForm";
import { GoldDust } from "./GoldDust";
import { PerfHud } from "./PerfHud";

const EASE = [0.22, 1, 0.36, 1] as const;

const cleanUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function ContactSection({ index }: { index: string }) {
  const { profile, social, resume } = portfolio;
  const reduce = useReducedMotion();
  const links = social.filter((s) => s.id !== "email");
  const meta = [profile.availability, profile.location].filter(Boolean);

  const rowClass =
    "group flex items-baseline justify-between gap-6 border-t border-line py-5 transition-colors duration-[var(--dur-fast)] hover:border-gold";

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative scroll-mt-16 overflow-hidden border-t border-line px-6 pb-10 pt-28 sm:px-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1/3 left-1/2 h-[90vh] w-[90vh] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(184,155,94,0.10),transparent)]"
      />

      <GoldDust
        max={40}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative mx-auto max-w-[1400px]">
        <p aria-hidden="true" className="eyebrow">
          {index} / {"<Contact />"}
        </p>

        <Reveal>
          <h2
            id="contact-title"
            className="display mt-8 text-[clamp(4rem,13vw,12rem)]"
          >
            Let’s talk<span className="italic text-gold">.</span>
          </h2>
        </Reveal>

        <motion.span
          aria-hidden="true"
          className="mt-8 block h-px w-full origin-left bg-gold/70"
          {...(reduce
            ? {}
            : {
                initial: { scaleX: 0 },
                whileInView: { scaleX: 1 },
                viewport: { once: true, margin: "0px 0px -10% 0px" },
                transition: { duration: 1.4, ease: EASE },
              })}
        />

        {meta.length > 0 && (
          <Reveal className="mt-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory-dim">
              {meta.join("  /  ")}
            </p>
          </Reveal>
        )}

        <div className="mt-16 grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-6">Email</p>
            <CopyEmail email={profile.email} />
            <div className="mt-20">
              <p className="eyebrow mb-8">Or write here</p>
              <ContactForm />
            </div>
          </Reveal>

          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
            <p className="eyebrow mb-6">Elsewhere</p>
            <ul>
              {links.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowClass}
                  >
                    <span className="display text-3xl transition-colors duration-[var(--dur-fast)] group-hover:text-gold">
                      {s.label}
                    </span>
                    <span className="truncate font-mono text-[0.68rem] text-ivory/60">
                      {cleanUrl(s.url)} ↗
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={resume.file}
                  download={resume.fileName}
                  className={rowClass}
                >
                  <span className="display text-3xl transition-colors duration-[var(--dur-fast)] group-hover:text-gold">
                    Résumé
                  </span>
                  <span className="font-mono text-[0.68rem] text-ivory/60">
                    PDF ↓
                  </span>
                </a>
              </li>
              <li className="border-t border-line" />
            </ul>
          </Reveal>
        </div>

        <footer className="mt-28 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-6 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ivory/60">
          <p>
            © {profile.name}
            {profile.location && ` / ${profile.location}`}
          </p>
          <PerfHud />
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <ModeLink
              to="developer"
              className="transition-colors duration-[var(--dur-fast)] hover:text-gold"
            >
              Developer mode →
            </ModeLink>
            <a
              href="#top"
              className="transition-colors duration-[var(--dur-fast)] hover:text-gold"
            >
              Back to top ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
