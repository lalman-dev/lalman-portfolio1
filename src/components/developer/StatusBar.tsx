import { BASE_META } from "./meta";

export function StatusBar({ lastExit }: { lastExit: number }) {
  const { versions, build } = BASE_META;

  return (
    <footer className="flex items-center justify-between gap-4 border-t border-dev-line bg-dev-panel px-4 py-1.5 text-[11px] text-dev-dim">
      <span className="truncate">portfolio-sh · read-only</span>
      <span className="flex shrink-0 items-center gap-4">
        {versions?.next && <span className="hidden sm:inline">Next.js {versions.next}</span>}
        {build && <span>build {build}</span>}
        <span className={lastExit === 0 ? "text-dev-ok" : "text-dev-err"}>
          exit {lastExit}
        </span>
      </span>
    </footer>
  );
}
