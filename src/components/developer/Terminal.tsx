"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { portfolio } from "@/data/portfolio";
import { complete } from "@/lib/terminal/complete";
import { blank, line, seg } from "@/lib/terminal/text";
import type { Context, Line } from "@/lib/terminal/types";
import { BASE_META } from "./meta";
import { OutputLine } from "./Output";
import type { TerminalApi } from "./useTerminal";

const CTX: Context = { portfolio, meta: BASE_META };
const USER = `${portfolio.profile.name.toLowerCase()}@portfolio`;

const BANNER: Line[] = [
  line(seg("portfolio-sh", "accent"), seg("  a read-only shell for lalman.dev", "muted")),
  line(seg("A simulation: nothing you type is executed.", "muted")),
  blank(),
  line(
    "Welcome to Lalman’s interactive portfolio. Explore my projects, skills and experience.",
  ),
  line(
    "Click a command in the guide, or type one. ",
    seg("Tab", "key"),
    " completes. ",
    seg("Esc", "key"),
    " then ",
    seg("Tab", "key"),
    " leaves the prompt.",
  ),
  blank(),
  line(
    seg("try  ", "muted"),
    seg("whoami", "accent", { run: "whoami" }),
    "   ",
    seg("projects", "accent", { run: "projects" }),
    "   ",
    seg("skills", "accent", { run: "skills" }),
    "   ",
    seg("sudo hire lalman", "accent", { run: "sudo hire lalman" }),
  ),
];

function Prompt() {
  return (
    <span className="select-none">
      <span className="text-dev-accent">{USER}</span>
      <span className="text-dev-dim">:~$ </span>
    </span>
  );
}

export function Terminal({ terminal }: { terminal: TerminalApi }) {
  const { entries, lastExit, history, run, interrupt, clear } = terminal;
  const [value, setValue] = useState("");
  const [hint, setHint] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const escaped = useRef(false);

  useEffect(() => {
    // Do not pop the keyboard open on touch devices.
    if (window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, hint]);

  const refocus = () => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  };

  const runFromOutput = (command: string) => {
    run(command);
    refocus();
  };

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value);
    setHint([]);
    history.reset();
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    const key = e.key;

    if (key === "Enter") {
      e.preventDefault();
      run(value);
      setValue("");
      setHint([]);
      return;
    }

    if (key === "ArrowUp") {
      e.preventDefault();
      const previous = history.prev(value);
      if (previous !== null) setValue(previous);
      return;
    }

    if (key === "ArrowDown") {
      e.preventDefault();
      const next = history.next();
      if (next !== null) setValue(next);
      return;
    }

    if (key === "Tab" && !e.shiftKey) {
      // Escape, then Tab, hands focus back to the page so keyboard users are never trapped.
      if (escaped.current) {
        escaped.current = false;
        return;
      }
      e.preventDefault();
      const result = complete(value, CTX);
      if (result.value !== value) {
        setValue(result.value);
        history.reset();
      }
      setHint(result.options.length > 1 ? result.options : []);
      return;
    }

    if (key === "Escape") {
      escaped.current = true;
      setHint([]);
      return;
    }

    if (e.ctrlKey && key.toLowerCase() === "l") {
      e.preventDefault();
      clear();
      return;
    }

    if (e.ctrlKey && key.toLowerCase() === "c") {
      const input = e.currentTarget;
      if (input.selectionStart !== input.selectionEnd) return; // let people copy
      e.preventDefault();
      interrupt(value);
      setValue("");
      setHint([]);
      return;
    }

    escaped.current = false;
  }

  const pickHint = (option: string) => {
    setValue((current) => current.replace(/\S*$/, option) + " ");
    setHint([]);
    refocus();
  };

  return (
    <section
      aria-label="Terminal"
      className="flex min-h-0 flex-1 flex-col focus-within:bg-dev-panel/30"
    >
      <div
        ref={scrollRef}
        onClick={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
        className="dev-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 text-base leading-relaxed sm:px-6 lg:text-[13px]"
      >
        <div className="mb-4">
          {BANNER.map((l, i) => (
            <OutputLine key={i} line={l} onRun={runFromOutput} />
          ))}
        </div>

        <div role="log" aria-live="polite" aria-relevant="additions">
          {entries.map((entry) => (
            <div key={entry.id} className="mb-3">
              <div className="whitespace-pre-wrap break-words">
                <Prompt />
                <span className="text-dev-bright">{entry.input}</span>
              </div>
              {entry.result?.lines.map((l, i) => (
                <OutputLine key={i} line={l} onRun={runFromOutput} />
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-baseline">
          {lastExit !== 0 && (
            <span aria-hidden="true" className="mr-2 select-none text-dev-err">
              ✗ {lastExit}
            </span>
          )}
          <label htmlFor="terminal-input" className="shrink-0">
            <Prompt />
            <span className="sr-only">command</span>
          </label>
          <input
            ref={inputRef}
            id="terminal-input"
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            aria-label="Terminal command input"
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-dev-bright caret-dev-accent outline-none"
          />
        </div>

        {hint.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-dev-dim">
            {hint.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => pickHint(option)}
                className="hover:text-dev-accent"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
