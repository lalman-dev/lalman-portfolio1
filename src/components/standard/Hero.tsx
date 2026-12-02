"use client";

import { motion, useReducedMotion } from "framer-motion";
import { portfolio } from "@/data/portfolio";
import { ModeLink } from "@/components/shared/ModeTransition";
import { CodeHint } from "./CodeHint";
import { GoldDust } from "./GoldDust";
import { Magnetic } from "./Magnetic";
import { HeroVisual } from "./HeroVisual";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { profile, resume } = portfolio;
  const reduce = useReducedMotion();

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    <section
      id="top"
      className="relative flex min-h-dvh items-end overflow-hidden px-6 pb-16 pt-28 sm:px-12 lg:items-center lg:pb-20"
    >
      {/* portrait layer */}
      <motion.div
        aria-hidden={profile.image ? undefined : true}
        className="pointer-events-none absolute inset-0 z-0"
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0, x: 32 },
              animate: { opacity: 1, x: 0 },
              transition: { duration: 1.6, delay: 0.2, ease: EASE },
            })}
      >
        <HeroVisual image={profile.image} alt={`Portrait of ${profile.name}`} />
      </motion.div>

      {/* ambient light */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-1/4 bottom-[-30%] z-0 h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(closest-side,rgba(184,155,94,0.10),transparent)]"
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              transition: { duration: 1.6, ease: EASE },
            })}
      />
      <span
        aria-hidden="true"
        className="scroll-cue absolute bottom-0 left-1/2 z-10 hidden lg:block"
      />
      <GoldDust className="pointer-events-none absolute inset-0 z-[1] h-full w-full" />
      <CodeHint />

      <div className="relative z-10 mx-auto w-full max-w-[1400px]">
        <motion.p className="eyebrow" {...rise(0.5)}>
          {profile.location}
        </motion.p>

        <h1
          aria-label={profile.name}
          className="display mt-8 whitespace-nowrap text-[clamp(4rem,14vw,11rem)]"
        >
          {[...profile.name].map((ch, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="inline-block overflow-hidden pt-[0.06em] align-bottom"
            >
              <motion.span
                className="inline-block"
                {...(reduce
                  ? {}
                  : {
                      initial: { y: "110%" },
                      animate: { y: 0 },
                      transition: {
                        duration: 1,
                        delay: 0.7 + i * 0.06,
                        ease: EASE,
                      },
                    })}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p className="mt-8 text-lg text-ivory-dim" {...rise(1.2)}>
          {profile.title}
        </motion.p>
        <motion.p
          className="font-display mt-3 max-w-lg text-2xl italic leading-[1.15] text-ivory sm:text-3xl"
          {...rise(1.3)}
        >
          {profile.headline}
        </motion.p>

        <motion.div
          className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4"
          {...rise(1.5)}
        >
          <Magnetic>
            <a
              href="#work"
              className="btn-sheen inline-block bg-gold px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-obsidian transition-colors duration-[var(--dur-fast)] hover:bg-ivory"
            >
              Explore projects
            </a>
          </Magnetic>
          <a
            href={resume.file}
            download={resume.fileName}
            className="border border-line bg-obsidian/40 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors duration-[var(--dur-fast)] hover:border-gold"
          >
            Download résumé
          </a>
          <a
            href="#contact"
            className="border-b border-gold/50 pb-1 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors duration-[var(--dur-fast)] hover:border-gold"
          >
            Contact
          </a>
        </motion.div>

        <motion.div className="mt-16" {...rise(1.9)}>
          <ModeLink
            to="developer"
            className="text-sm text-ivory-dim transition-colors hover:text-gold"
          >
            Curious how this was built? Explore Developer Mode →
          </ModeLink>
        </motion.div>
      </div>
    </section>
  );
}
