"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { portfolio } from "@/data/portfolio";
import { useDepthPointer } from "@/hooks/useDepthPointer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ModeLink } from "@/components/shared/ModeTransition";
import { HeroScene } from "./HeroScene";
import { Magnetic } from "./Magnetic";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { profile, resume } = portfolio;
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { x: px, y: py } = useDepthPointer(sectionRef);

  // 0 → 1 while the hero is pinned (22dvh of native scroll), then it scrolls away.
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const sceneScale = useTransform(p, [0, 1], [1, 0.9]);
  const sceneOpacity = useTransform(p, [0, 1], [1, 0.3]);
  const textY = useTransform(p, [0, 1], ["0%", "-8%"]);
  const textOpacity = useTransform(p, [0, 0.7, 1], [1, 0.85, 0.55]);
  const textX = useTransform(px, [-0.5, 0.5], [-8, 8]);
  const seam = useTransform(p, [0.15, 1], [0, 1]);
  const cue = useTransform(p, [0, 0.25], [1, 0]);

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    <section ref={sectionRef} id="top" className="relative">
      <div
        className={`${
          reduce ? "relative" : "sticky top-0"
        } flex min-h-dvh items-end overflow-hidden px-6 pb-16 pt-28 sm:px-12 lg:items-center lg:pb-20`}
      >
        <motion.div
          className="absolute inset-0 z-0 origin-[50%_40%]"
          style={
            reduce ? undefined : { scale: sceneScale, opacity: sceneOpacity }
          }
        >
          <HeroScene
            px={px}
            py={py}
            image={profile.image}
            alt={`Portrait of ${profile.name}`}
          />
        </motion.div>

        {/* exit: the scene dissolves into the page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 bg-gradient-to-b from-transparent to-obsidian"
        />

        {/* horizon hairline: draws across as the hero recedes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 bottom-4 z-[2] sm:inset-x-12"
        >
          <motion.span
            className="block h-px origin-center bg-gradient-to-r from-transparent via-gold/70 to-transparent"
            style={reduce ? undefined : { scaleX: seam }}
          />
        </div>

        <motion.a
          href="#work"
          aria-label="Scroll to selected work"
          className="group absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
          style={reduce ? undefined : { opacity: cue }}
        >
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-ivory-dim transition-colors group-hover:text-gold">
            Scroll
          </span>
          <span aria-hidden="true" className="scroll-cue" />
        </motion.a>

        {/* typography plane: flat (crisp text), with a small counter-parallax */}
        <motion.div
          className="relative z-10 mx-auto w-full max-w-[1400px]"
          style={
            reduce ? undefined : { y: textY, x: textX, opacity: textOpacity }
          }
        >
          <div className="flex items-center gap-4">
            <motion.span
              aria-hidden="true"
              className="block h-px w-12 origin-left bg-gold"
              {...(reduce
                ? {}
                : {
                    initial: { scaleX: 0 },
                    animate: { scaleX: 1 },
                    transition: { duration: 1, delay: 0.4, ease: EASE },
                  })}
            />
            <motion.p className="eyebrow" {...rise(0.5)}>
              {profile.location}
            </motion.p>
          </div>

          <h1
            aria-label={profile.name}
            className="display hero-name mt-8 whitespace-nowrap text-[clamp(5.5rem,16vw,14rem)]"
          >
            {[...profile.name].map((ch, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="inline-block overflow-hidden pb-[0.04em] pt-[0.1em] align-bottom"
              >
                <motion.span
                  className="inline-block origin-bottom-left"
                  {...(reduce
                    ? {}
                    : {
                        initial: { y: "118%", skewY: 10, scaleY: 1.18 },
                        animate: { y: 0, skewY: 0, scaleY: 1 },
                        transition: {
                          duration: 1.15,
                          delay: 0.7 + i * 0.07,
                          ease: EASE,
                        },
                      })}
                >
                  {ch === " " ? "\u00A0" : ch}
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
                className="btn-sheen inline-block bg-gold px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-obsidian transition-colors duration-[var(--dur-fast)] hover:bg-ivory active:scale-[0.97] focus-visible:outline-ivory"
              >
                Explore projects
              </a>
            </Magnetic>
            <a
              href={resume.file}
              download={resume.fileName}
              className="border border-line bg-obsidian/40 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors duration-[var(--dur-fast)] hover:border-gold hover:bg-obsidian/70 active:scale-[0.97]"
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
        </motion.div>
      </div>
      {/* native-scroll dwell: keeps the hero pinned while it recedes */}
      {!reduce && <div aria-hidden="true" className="h-[22dvh]" />}
    </section>
  );
}
