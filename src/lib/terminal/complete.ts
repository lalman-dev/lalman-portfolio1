import { REGISTRY } from "./commands";
import type { Context } from "./types";

export interface Completion {
  /** The full input after completion. Equals the input when nothing could be done. */
  value: string;
  /** Every candidate, for the UI to list when there is more than one. */
  options: string[];
}

function commonPrefix(values: string[]): string {
  if (values.length === 0) return "";
  let prefix = values[0];
  for (const v of values.slice(1)) {
    while (!v.toLowerCase().startsWith(prefix.toLowerCase())) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

/** Tab completion for the command name, flags, flag values and positional arguments. */
export function complete(input: string, ctx: Context): Completion {
  const none: Completion = { value: input, options: [] };

  // Keep it predictable: no completion inside quotes.
  if (/["']/.test(input)) return none;

  const endsWithSpace = /\s$/.test(input);
  const words = input.trim().length === 0 ? [] : input.trim().split(/\s+/);
  const partial = endsWithSpace || words.length === 0 ? "" : (words.pop() as string);
  const done = words; // fully typed words before the partial one
  const prefix = input.slice(0, input.length - partial.length);

  let candidates: string[] = [];

  if (done.length === 0) {
    candidates = [...REGISTRY.keys()];
  } else {
    const spec = REGISTRY.get(done[0].toLowerCase());
    if (!spec) return none;

    const args = done.slice(1);
    const last = args[args.length - 1];
    const lastFlag = last?.startsWith("--") ? last.slice(2) : undefined;

    if (partial.startsWith("--")) {
      candidates = Object.keys(spec.flags ?? {}).map((f) => `--${f}`);
    } else if (lastFlag && spec.flags?.[lastFlag] === "value") {
      candidates = spec.flagValues?.[lastFlag]?.(ctx) ?? [];
    } else {
      // Count positionals typed so far (skip flags and the values they consumed).
      let position = 0;
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a.startsWith("--")) {
          if (!a.includes("=") && spec.flags?.[a.slice(2)] === "value") i += 1;
          continue;
        }
        position += 1;
      }
      candidates = spec.positionals?.(ctx, position) ?? [];
    }
  }

  const matches = [
    ...new Set(
      candidates.filter((c) => c.toLowerCase().startsWith(partial.toLowerCase())),
    ),
  ].sort();

  if (matches.length === 0) return none;
  if (matches.length === 1) {
    return { value: `${prefix}${matches[0]} `, options: matches };
  }

  const shared = commonPrefix(matches);
  return {
    value: shared.length > partial.length ? `${prefix}${shared}` : input,
    options: matches,
  };
}
