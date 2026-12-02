import type { Portfolio } from "@/data/types";

export type Tone = "accent" | "muted" | "ok" | "warn" | "err" | "key";

export interface Segment {
  text: string;
  tone?: Tone;
  /** Clicking this segment runs the command in the terminal. */
  run?: string;
  /** Clicking this segment opens the URL in a new tab. */
  href?: string;
}

export type Line = Segment[];

/** Things the UI must do. The engine itself never touches the DOM. */
export type Effect =
  | { type: "clear" }
  | { type: "open-url"; url: string }
  | { type: "download"; file: string; fileName: string }
  | { type: "open-project"; id: string }
  | { type: "switch-mode"; mode: "standard" };

export interface CommandResult {
  lines: Line[];
  effects: Effect[];
  exitCode: number;
}

/** Facts only the runtime knows. Passed in so the engine stays pure and testable. */
export interface Meta {
  versions?: Record<string, string>;
  uptimeMs?: number;
  build?: string;
}

export interface Context {
  portfolio: Portfolio;
  meta: Meta;
}

export type FlagKind = "bool" | "value";
export type FlagSpec = Record<string, FlagKind>;

export interface ParsedArgs {
  positional: string[];
  flags: Record<string, string | true>;
}
