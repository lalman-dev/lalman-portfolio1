import { portfolio } from "@/data/portfolio";
import { formatDuration, formatMonth } from "@/lib/format";
import { Reveal } from "@/components/shared/Reveal";

const ordered = [...portfolio.experience].sort((a, b) =>
  b.start.localeCompare(a.start),
);

export function ExperienceSection() {
  return (
    <div className="mt-8">
      <p className="max-w-xl text-ivory-dim">
        Where I have worked, most recent first.
      </p>

      <div className="mt-14">
        {ordered.map((x) => {
          const current = x.end === "present";
          const duration = formatDuration(x.start, x.end);

          return (
            <Reveal
              key={x.id}
              className="grid gap-x-12 gap-y-6 border-t border-line py-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <p className="display text-3xl sm:text-4xl">
                  {formatMonth(x.start)}
                  <span className="text-ivory/30"> — </span>
                  {formatMonth(x.end)}
                </p>
                {duration && (
                  <p className="mt-3 font-mono text-xs text-ivory-dim">
                    {duration}
                  </p>
                )}
                <p className="mt-6 flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.22em] text-gold">
                  {current && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-gold"
                    />
                  )}
                  {x.kind === "engineering" ? "Engineering" : "Business"}
                  {current && " / Current"}
                </p>
              </div>

              <div className="lg:col-span-8">
                <h3 className="display text-3xl sm:text-5xl">{x.role}</h3>
                <p className="mt-3 text-lg text-ivory-dim">{x.organization}</p>
                <p className="mt-8 max-w-2xl text-ivory/80">{x.summary}</p>

                {x.highlights.length > 0 && (
                  <ul className="mt-6 max-w-2xl space-y-3">
                    {x.highlights.map((h) => (
                      <li key={h} className="flex gap-3 text-ivory-dim">
                        <span
                          aria-hidden="true"
                          className="mt-[0.7em] h-px w-4 shrink-0 bg-gold"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          );
        })}
        <div className="border-t border-line" />
      </div>
    </div>
  );
}
