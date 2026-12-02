import type { Line, Segment, Tone } from "./types";

export const seg = (
  text: string,
  tone?: Tone,
  extra?: Pick<Segment, "run" | "href">,
): Segment => ({ text, ...(tone ? { tone } : {}), ...extra });

export const line = (...parts: (Segment | string)[]): Line =>
  parts.map((p) => (typeof p === "string" ? { text: p } : p));

export const blank = (): Line => [{ text: "" }];

export function pad(text: string, width: number): string {
  return text.length >= width ? text : text + " ".repeat(width - text.length);
}

/** "Next.js" -> "nextjs". Used to match user input against ids and names. */
export function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Edit distance with adjacent transpositions ("hlep" is 1 away from "help"). */
export function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** Closest candidates for a mistyped input: prefix matches first, then small edit distance. */
export function suggest(
  input: string,
  candidates: readonly string[],
  limit = 3,
): string[] {
  const q = input.toLowerCase();
  if (!q) return [];
  const max = q.length <= 4 ? 1 : 2;

  return candidates
    .map((candidate) => {
      const c = candidate.toLowerCase();
      return { candidate, score: c.startsWith(q) ? 0 : distance(q, c) };
    })
    .filter((x) => x.score <= max)
    .sort((a, b) => a.score - b.score || a.candidate.localeCompare(b.candidate))
    .slice(0, limit)
    .map((x) => x.candidate);
}
