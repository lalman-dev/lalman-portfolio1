"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MouseEvent } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { portfolio } from "@/data/portfolio";
import { complete } from "@/lib/terminal/complete";
import { blank, line, seg } from "@/lib/terminal/text";
import type { Context, Line } from "@/lib/terminal/types";
import { BASE_META } from "./meta";
import { OutputLine } from "./Output";
import type { TerminalApi } from "./useTerminal";

export interface TerminalSize {
  cols: number;
  rows: number;
}

const CTX: Context = { portfolio, meta: BASE_META };
const USER = `${portfolio.profile.name.toLowerCase()}@portfolio`;

function formatLogin(d: Date): string {
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  const month = d.toLocaleDateString("en-US", { month: "short" });
  const day = String(d.getDate()).padStart(2, " ");
  return `${weekday} ${month} ${day} ${d.toTimeString().slice(0, 8)}`;
}

// One timestamp per page load, read without setState and safe for hydration.
let loginStamp = "";
const subscribe = () => () => {};
const getLoginStamp = () => {
  if (!loginStamp) loginStamp = formatLogin(new Date());
  return loginStamp;
};
const getServerStamp = () => "";

const NARROW = "(max-width: 1023px)";
const subscribeNarrow = (notify: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener?.("change", notify);
  return () => mq.removeEventListener?.("change", notify);
};
const getNarrow = () => window.matchMedia(NARROW).matches;
const getServerNarrow = () => false;

const QUICK = ["whoami", "projects", "skills", "experience", "contact", "help"];

const chipClass =
  "shrink-0 rounded-full border border-dev-line px-3.5 py-2 text-[13px] text-dev-fg/90 transition-colors active:border-dev-accent active:text-dev-accent";

function bannerLines(login: string): Line[] {
  return [
    ...(login ? [line(seg(`Last login: ${login} on ttys000`, "muted"))] : []),
    line(
      seg(
        "This is a simulated session, not a real shell. Nothing you type is executed.",
        "muted",
      ),
    ),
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
}

function Prompt({ failed = false }: { failed?: boolean }) {
  return (
    <span className="select-none">
      <span className="text-dev-ok">{USER}</span>{" "}
      <span className="text-dev-accent">~</span>{" "}
      <span className={failed ? "text-dev-err" : "text-dev-dim"}>%</span>{" "}
    </span>
  );
}

export function Terminal({
  terminal,
  onSize,
}: {
  terminal: TerminalApi;
  onSize?: (size: TerminalSize) => void;
}) {
  const { entries, lastExit, history, run, interrupt, clear } = terminal;
  const login = useSyncExternalStore(subscribe, getLoginStamp, getServerStamp);
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    getNarrow,
    getServerNarrow,
  );
  const [value, setValue] = useState("");
  const [hint, setHint] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const escaped = useRef(false);
  const chipFocused = useRef(false);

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

  // Real columns x rows, like the size in Terminal.app's title bar.
  useEffect(() => {
    const el = scrollRef.current;
    const probe = probeRef.current;
    if (!el || !probe || !onSize || typeof ResizeObserver === "undefined")
      return;

    let last = "";
    const measure = () => {
      const charWidth = probe.getBoundingClientRect().width / 10;
      const style = getComputedStyle(el);
      const lineHeight = parseFloat(style.lineHeight);
      if (!charWidth || !lineHeight) return;

      const width =
        el.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      const height =
        el.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom);
      const cols = Math.floor(width / charWidth);
      const rows = Math.floor(height / lineHeight);
      if (cols < 1 || rows < 1) return;

      const key = `${cols}x${rows}`;
      if (key === last) return;
      last = key;
      onSize({ cols, rows });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [onSize]);

  const refocus = () => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  };

  const runFromOutput = (command: string) => {
    run(command);
    refocus();
  };

  const doTab = () => {
    const result = complete(value, CTX);
    if (result.value !== value) {
      setValue(result.value);
      history.reset();
    }
    setHint(result.options.length > 1 ? result.options : []);
  };

  const doNext = () => {
    const next = history.next();
    if (next !== null) setValue(next);
  };

  const doPrev = () => {
    const previous = history.prev(value);
    if (previous !== null) setValue(previous);
  };

  // Chips keep the keyboard open when it was open, and never open it when it was not.
  const rememberFocus = () => {
    chipFocused.current = document.activeElement === inputRef.current;
  };
  const keepFocus = (e: MouseEvent) => e.preventDefault();
  const afterChip = () => {
    if (chipFocused.current) inputRef.current?.focus({ preventScroll: true });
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
      doPrev();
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
      doTab();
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
    <section aria-label="Terminal" className="flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button,a")) return;
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
        className="dev-scroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 text-[14px] leading-[1.35] sm:px-5 lg:text-[13px]"
      >
        <span
          ref={probeRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 whitespace-pre"
        >
          MMMMMMMMMM
        </span>

        <div className="mb-4">
          {bannerLines(login).map((l, i) => (
            <OutputLine
              key={i}
              line={l}
              onRun={runFromOutput}
              compact={narrow}
            />
          ))}
        </div>

        <div role="log" aria-live="polite" aria-relevant="additions">
          {entries.map((entry) => (
            <div key={entry.id} className="term-entry mb-3">
              <div className="whitespace-pre-wrap break-words">
                <Prompt
                  failed={entry.result !== null && entry.result.exitCode !== 0}
                />
                <span className="text-dev-bright">{entry.input}</span>
              </div>
              {entry.result?.lines.map((l, i) => (
                <OutputLine
                  key={i}
                  line={l}
                  onRun={runFromOutput}
                  compact={narrow}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-baseline">
          <label htmlFor="terminal-input" className="shrink-0">
            <Prompt failed={lastExit !== 0} />
            <span className="sr-only">command</span>
          </label>
          <input
            ref={inputRef}
            id="terminal-input"
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            onFocus={() =>
              window.setTimeout(() => {
                const el = scrollRef.current;
                if (el) el.scrollTop = el.scrollHeight;
              }, 300)
            }
            aria-label="Terminal command input"
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-base text-dev-bright term-caret outline-none lg:text-[13px]"
          />
        </div>

        {hint.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-dev-dim">
            {hint.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => pickHint(option)}
                className="py-1.5 hover:text-dev-accent lg:py-0"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        role="toolbar"
        aria-label="Quick commands"
        className="flex shrink-0 gap-2 overflow-x-auto border-t border-dev-line bg-dev-panel px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 font-ui lg:hidden"
      >
        {[
          { key: "tab", label: "Tab", aria: "Complete (Tab)", act: doTab },
          { key: "prev", label: "↑", aria: "Previous command", act: doPrev },
          { key: "next", label: "↓", aria: "Next command", act: doNext },
          ...QUICK.map((command) => ({
            key: command,
            label: command,
            aria: `Run ${command}`,
            act: () => run(command),
          })),
        ].map((c) => (
          <button
            key={c.key}
            type="button"
            aria-label={c.aria}
            className={chipClass}
            onPointerDown={rememberFocus}
            onMouseDown={keepFocus}
            onClick={() => {
              c.act();
              afterChip();
            }}
          >
            {c.label}
          </button>
        ))}
      </div>
    </section>
  );
}
