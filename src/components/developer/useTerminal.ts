"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { portfolio } from "@/data/portfolio";
import { run as runEngine } from "@/lib/terminal/engine";
import { History } from "@/lib/terminal/history";
import type { CommandResult, Effect } from "@/lib/terminal/types";
import { BASE_META } from "./meta";

export interface Entry {
  id: number;
  input: string;
  /** null for a blank Enter or an interrupted line. */
  result: CommandResult | null;
}

export interface TerminalApi {
  entries: Entry[];
  lastExit: number;
  history: History;
  run: (input: string) => void;
  interrupt: (partial: string) => void;
  clear: () => void;
}

const MAX_ENTRIES = 200;

export function useTerminal(onEffect: (effect: Effect) => void): TerminalApi {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [lastExit, setLastExit] = useState(0);
  const [history] = useState(() => new History());
  const nextId = useRef(0);

  const effectRef = useRef(onEffect);
  useEffect(() => {
    effectRef.current = onEffect;
  }, [onEffect]);

  const append = useCallback((input: string, result: CommandResult | null) => {
    const id = nextId.current++;
    setEntries((prev) => [...prev, { id, input, result }].slice(-MAX_ENTRIES));
  }, []);

  const run = useCallback(
    (raw: string) => {
      const input = raw.trim();
      if (!input) {
        append("", null); // a blank Enter just prints a fresh prompt, like a real shell
        return;
      }

      history.push(input);
      const result = runEngine(input, {
        portfolio,
        meta: { ...BASE_META, uptimeMs: performance.now() },
      });

      if (result.effects.some((e) => e.type === "clear")) setEntries([]);
      else append(input, result);

      setLastExit(result.exitCode);
      for (const effect of result.effects) {
        if (effect.type !== "clear") effectRef.current(effect);
      }
    },
    [append, history],
  );

  const interrupt = useCallback(
    (partial: string) => {
      append(`${partial}^C`, null);
      setLastExit(130);
    },
    [append],
  );

  const clear = useCallback(() => setEntries([]), []);

  return { entries, lastExit, history, run, interrupt, clear };
}
