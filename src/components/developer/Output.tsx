import type { Line, Segment, Tone } from "@/lib/terminal/types";

const TONE: Record<Tone, string> = {
  accent: "text-dev-accent",
  muted: "text-dev-dim",
  ok: "text-dev-ok",
  warn: "text-dev-warn",
  err: "text-dev-err",
  key: "text-dev-bright",
};

const interactive =
  "cursor-pointer underline decoration-dev-line decoration-1 underline-offset-4 transition-colors hover:decoration-current";

function SegmentView({
  segment,
  onRun,
}: {
  segment: Segment;
  onRun: (command: string) => void;
}) {
  const { text, tone, run, href } = segment;
  const color = tone ? TONE[tone] : "";

  if (run) {
    return (
      <button
        type="button"
        onClick={() => onRun(run)}
        className={`${color} ${interactive} text-left`}
      >
        {text}
      </button>
    );
  }

  if (href) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`${color} ${interactive}`}
      >
        {text}
      </a>
    );
  }

  return <span className={color}>{text}</span>;
}

export function OutputLine({
  line,
  onRun,
}: {
  line: Line;
  onRun: (command: string) => void;
}) {
  const empty = line.length === 0 || line.every((s) => s.text === "");
  return (
    <div className="min-h-[1.6em] whitespace-pre-wrap break-words">
      {empty
        ? "\u00a0"
        : line.map((segment, i) => (
            <SegmentView key={i} segment={segment} onRun={onRun} />
          ))}
    </div>
  );
}
