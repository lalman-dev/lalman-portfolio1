"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getSkill, portfolio } from "@/data/portfolio";

type Tone = "kw" | "id" | "str" | "pun" | "com";
type Seg = [text: string, tone: Tone];

const TONE: Record<Tone, string> = {
  kw: "text-gold",
  id: "text-ivory/85",
  str: "text-ivory-dim",
  pun: "text-ivory/40",
  com: "text-ivory/30",
};

function buildLines(): Seg[][] {
  const { profile, education } = portfolio;
  const stack = ["react", "nextjs", "typescript"]
    .map((id) => getSkill(id)?.name)
    .filter((n): n is string => Boolean(n));

  const prop = (key: string, value: Seg[]): Seg[] => [
    ["  ", "pun"],
    [key, "id"],
    [": ", "pun"],
    ...value,
    [",", "pun"],
  ];

  const lines: Seg[][] = [
    [["// portfolio.ts", "com"]],
    [
      ["const ", "kw"],
      ["lalman", "id"],
      [" = {", "pun"],
    ],
    prop("role", [[`"${profile.title}"`, "str"]]),
    prop("base", [[`"${profile.location}"`, "str"]]),
    prop("stack", [[`[${stack.map((s) => `"${s}"`).join(", ")}]`, "str"]]),
  ];

  const degree = education[0]?.degree;
  if (degree) lines.push(prop("from", [[`"${degree}"`, "str"]]));
  lines.push([["};", "pun"]]);
  return lines;
}

const LINES = buildLines();
const LEN = LINES.map((segs) => segs.reduce((n, [t]) => n + t.length, 0));
const START = LEN.map((_, i) => LEN.slice(0, i).reduce((n, l) => n + l + 1, 0));
const TOTAL = START[START.length - 1] + LEN[LEN.length - 1];

export function CodeHint() {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let id = 0;
    let n = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        n += 1;
        setCount(n);
        if (n >= TOTAL) window.clearInterval(id);
      }, 30);
    }, 2400);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [reduce]);

  const shown = reduce ? TOTAL : Math.min(count, TOTAL);
  const activeLine = Math.max(
    0,
    LINES.findLastIndex((_, i) => shown >= START[i]),
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-10 right-6 z-10 hidden w-[23rem] select-none font-mono text-[11px] md:block lg:right-12"
      style={{ height: `${LINES.length * 1.7}em`, lineHeight: 1.7 }}
    >
      {LINES.map((segs, li) => {
        if (shown < START[li]) return <div key={li} />;
        let left = shown - START[li];
        return (
          <div key={li} className="flex whitespace-pre">
            <span className="w-6 shrink-0 text-ivory/20">{li + 1}</span>
            <span>
              {segs.map(([text, tone], si) => {
                const part = text.slice(0, Math.max(0, left));
                left -= text.length;
                return part ? (
                  <span key={si} className={TONE[tone]}>
                    {part}
                  </span>
                ) : null;
              })}
              {li === activeLine && <span className="caret" />}
            </span>
          </div>
        );
      })}
    </div>
  );
}
