import { REGISTRY, helpFor, unknownCommand, usageError } from "./commands";
import { line, seg } from "./text";
import { parseArgs, tokenize } from "./tokenize";
import type { CommandResult, Context } from "./types";

const EMPTY: CommandResult = { lines: [], effects: [], exitCode: 0 };

/**
 * Runs one line of input against the portfolio.
 * Pure: no DOM, no timers, no network. Everything the UI must do comes back as `effects`.
 *
 * Exit codes follow shell convention:
 * 0 ok, 1 failed, 2 bad usage, 126 refused (real command), 127 unknown command.
 */
export function run(input: string, ctx: Context): CommandResult {
  const tokenized = tokenize(input);
  if (!tokenized.ok) {
    return {
      lines: [line(seg("portfolio-sh: ", "err"), tokenized.error)],
      effects: [],
      exitCode: 2,
    };
  }

  const [first, ...rest] = tokenized.tokens;
  if (first === undefined) return EMPTY;

  // Lowercased so mobile auto-capitalisation ("Help") still works.
  const name = first.toLowerCase();
  const spec = REGISTRY.get(name);
  if (!spec) return unknownCommand(name);

  if (rest.includes("--help") || rest.includes("-h")) {
    return helpFor(spec.name, ctx);
  }

  if (spec.passthrough) {
    return spec.run({ positional: rest, flags: {} }, ctx);
  }

  const parsed = parseArgs(rest, spec.flags ?? {});
  if (!parsed.ok) return usageError(spec, parsed.error);

  return spec.run(parsed.args, ctx);
}

export const commandNames = (): string[] => [...REGISTRY.keys()];
