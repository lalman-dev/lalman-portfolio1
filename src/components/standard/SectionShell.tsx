import type { ReactNode } from "react";
import { GoldRule, MaskReveal, Reveal } from "@/components/shared/Reveal";

export function SectionShell({
  id,
  index,
  title,
  tag,
  children,
}: {
  id: string;
  index: string;
  title: string;
  tag: string;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-16 border-t border-line px-6 py-28 sm:px-12"
    >
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p aria-hidden="true" className="eyebrow">
            {index} / {`<${tag} />`}
          </p>
        </Reveal>
        <MaskReveal className="mt-6" delay={0.08}>
          <h2 id={`${id}-title`} className="display text-5xl sm:text-7xl">
            {title}
          </h2>
        </MaskReveal>
        <GoldRule className="mt-8 w-20" delay={0.35} />
        {children}
      </div>
    </section>
  );
}
