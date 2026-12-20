import { portfolio } from "@/data/portfolio";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "@/lib/terminal/commands";

export function CommandGuide({ onRun }: { onRun: (command: string) => void }) {
  const { commands } = portfolio;

  return (
    <section aria-labelledby="guide-title" className="px-5 py-5">
      <h2 id="guide-title" className="text-sm text-dev-bright">
        Command guide
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-dev-dim">
        You never need to type. <span className="lg:hidden">Tap</span>
        <span className="hidden lg:inline">Click</span> any command to run it in
        the terminal.
      </p>

      {CATEGORY_ORDER.map((category) => {
        const group = commands.filter((c) => c.category === category);
        if (group.length === 0) return null;

        return (
          <div key={category} className="mt-6">
            <h3 className="text-[0.68rem] uppercase tracking-[0.22em] text-dev-dim">
              {CATEGORY_LABEL[category]}
            </h3>
            <ul className="mt-2 space-y-3">
              {group.map((c) => {
                const extra = c.examples.filter(
                  (example) => example !== c.name,
                );
                return (
                  <li key={c.name}>
                    <button
                      type="button"
                      onClick={() => onRun(c.examples[0] ?? c.name)}
                      className="group block w-full text-left max-lg:py-1"
                    >
                      <span className="text-sm text-dev-accent group-hover:underline group-hover:underline-offset-4">
                        {c.name}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-dev-dim">
                        {c.description}
                      </span>
                    </button>
                    {extra.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {extra.map((example) => (
                          <button
                            key={example}
                            type="button"
                            onClick={() => onRun(example)}
                            className="rounded border border-dev-line px-2 py-0.5 text-[0.7rem] max-lg:px-3 max-lg:py-1.5 text-dev-fg/80 transition-colors hover:border-dev-accent hover:text-dev-accent"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
