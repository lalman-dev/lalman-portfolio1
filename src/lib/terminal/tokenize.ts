import type { FlagSpec, ParsedArgs } from "./types";

export type TokenizeResult =
  | { ok: true; tokens: string[] }
  | { ok: false; error: string };

export type ParseResult =
  | { ok: true; args: ParsedArgs }
  | { ok: false; error: string };

/** Shell-style splitting: whitespace, single and double quotes, backslash escapes. */
export function tokenize(input: string): TokenizeResult {
  const tokens: string[] = [];
  let current = "";
  let inToken = false;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (
        ch === "\\" &&
        quote === '"' &&
        (input[i + 1] === '"' || input[i + 1] === "\\")
      ) {
        current += input[++i];
      } else {
        current += ch;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      inToken = true;
      continue;
    }

    if (ch === "\\" && i + 1 < input.length) {
      current += input[++i];
      inToken = true;
      continue;
    }

    if (/\s/.test(ch)) {
      if (inToken) {
        tokens.push(current);
        current = "";
        inToken = false;
      }
      continue;
    }

    current += ch;
    inToken = true;
  }

  if (quote) {
    return {
      ok: false,
      error: `unterminated ${quote === '"' ? "double" : "single"} quote`,
    };
  }
  if (inToken) tokens.push(current);
  return { ok: true, tokens };
}

/** Splits tokens into positionals and flags according to a command's flag spec. */
export function parseArgs(tokens: string[], spec: FlagSpec): ParseResult {
  const positional: string[] = [];
  const flags: Record<string, string | true> = {};

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token === "--") {
      positional.push(...tokens.slice(i + 1));
      break;
    }

    if (token.startsWith("--") && token.length > 2) {
      const eq = token.indexOf("=");
      const name = eq === -1 ? token.slice(2) : token.slice(2, eq);
      const kind = spec[name];

      if (!kind) return { ok: false, error: `unknown option --${name}` };

      if (kind === "bool") {
        if (eq !== -1) {
          return { ok: false, error: `option --${name} does not take a value` };
        }
        flags[name] = true;
        continue;
      }

      if (eq !== -1) {
        const value = token.slice(eq + 1);
        if (!value) {
          return { ok: false, error: `option --${name} requires a value` };
        }
        flags[name] = value;
        continue;
      }

      const next = tokens[i + 1];
      if (next === undefined || next.startsWith("--")) {
        return { ok: false, error: `option --${name} requires a value` };
      }
      flags[name] = next;
      i += 1;
      continue;
    }

    if (token.length > 1 && token.startsWith("-")) {
      return { ok: false, error: `unknown option ${token}` };
    }

    positional.push(token);
  }

  return { ok: true, args: { positional, flags } };
}
