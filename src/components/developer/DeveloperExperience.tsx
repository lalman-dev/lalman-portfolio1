"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ModeLink,
  useModeTransition,
} from "@/components/shared/ModeTransition";
import type { Effect } from "@/lib/terminal/types";
import { CommandGuide } from "./CommandGuide";
import { download, openUrl } from "./effects";
import { GuideSheet } from "./GuideSheet";
import { MacWindow } from "./MacWindow";
import { ProjectPanel } from "./ProjectPanel";
import { Terminal, type TerminalSize } from "./Terminal";
import { useTerminal } from "./useTerminal";

type Side = "guide" | "project";

const tab = (active: boolean) =>
  `px-4 py-2 text-xs transition-colors max-lg:min-h-11 ${
    active
      ? "border-b border-dev-accent text-dev-bright"
      : "border-b border-transparent text-dev-dim hover:text-dev-fg"
  }`;

const isNarrow = () => window.matchMedia("(max-width: 1023px)").matches;

export function DeveloperExperience() {
  const go = useModeTransition();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [side, setSide] = useState<Side>("guide");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [size, setSize] = useState<TerminalSize | null>(null);

  // Follow the visual viewport so the on-screen keyboard never covers the prompt.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    const sync = () => {
      root.style.setProperty("--dev-vh", `${vv.height}px`);
      root.style.setProperty("--dev-vt", `${vv.offsetTop}px`);
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      root.style.removeProperty("--dev-vh");
      root.style.removeProperty("--dev-vt");
    };
  }, []);

  const onEffect = useCallback(
    (effect: Effect) => {
      switch (effect.type) {
        case "open-url":
          openUrl(effect.url);
          break;
        case "download":
          download(effect.file, effect.fileName);
          break;
        case "open-project":
          setProjectId(effect.id);
          setSide("project");
          if (isNarrow()) setSheetOpen(true);
          break;
        case "switch-mode":
          go(effect.mode);
          break;
        case "clear":
          break;
      }
    },
    [go],
  );

  const terminal = useTerminal(onEffect);

  const runFromSide = (command: string) => {
    setSheetOpen(false);
    terminal.run(command);
  };

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const activeSide: Side =
    side === "project" && projectId ? "project" : "guide";

  const sideBody = (
    <>
      <div
        role="tablist"
        aria-label="Guide and documents"
        className="flex shrink-0 border-b border-dev-line bg-dev-panel"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSide === "guide"}
          onClick={() => setSide("guide")}
          className={tab(activeSide === "guide")}
        >
          Guide
        </button>
        {projectId && (
          <button
            type="button"
            role="tab"
            aria-selected={activeSide === "project"}
            onClick={() => setSide("project")}
            className={tab(activeSide === "project")}
          >
            {projectId}
          </button>
        )}
      </div>

      <div
        key={activeSide}
        role="tabpanel"
        className="panel-in dev-scroll min-h-0 flex-1 overflow-y-auto bg-dev-panel"
      >
        {activeSide === "project" && projectId ? (
          <ProjectPanel
            projectId={projectId}
            onClose={() => {
              setProjectId(null);
              setSide("guide");
            }}
            onRun={runFromSide}
          />
        ) : (
          <CommandGuide onRun={runFromSide} />
        )}
      </div>
    </>
  );

  return (
    <main className="dev-root dev-desktop fixed inset-x-0 top-[var(--dev-vt,0px)] flex h-[var(--dev-vh,100dvh)] flex-col overflow-hidden pt-[env(safe-area-inset-top)] font-ui text-dev-fg lg:static lg:h-dvh lg:pt-0">
      <h1 className="sr-only">Lalman, developer mode</h1>
      <header className="hidden shrink-0 items-center justify-between px-5 py-3 text-xs text-dev-dim lg:flex">
        <p>
          lalman.dev <span className="opacity-70">/ developer</span>
        </p>
        <ModeLink
          to="standard"
          className="transition-colors hover:text-dev-bright"
        >
          ← Standard mode
        </ModeLink>
      </header>

      <div className="flex min-h-0 flex-1 justify-center lg:px-6 lg:pb-6">
        <div className="flex h-full w-full max-w-[1240px] gap-4 lg:max-h-[800px] lg:self-center">
          <MacWindow
            label="Terminal window"
            title={
              size
                ? `lalman — -zsh — ${size.cols}×${size.rows}`
                : "lalman — -zsh"
            }
            onClose={() => go("standard")}
            onZoom={() => setZoomed((z) => !z)}
            zoomed={zoomed}
            bodyClassName="font-term"
            className="flex min-w-0 flex-1"
            action={
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={sheetOpen}
                className="min-h-8 rounded-md border border-dev-line px-3 text-[12px] text-dev-fg/85 transition-colors active:bg-dev-line lg:hidden"
              >
                Guide{projectId ? " •" : ""}
              </button>
            }
          >
            <Terminal terminal={terminal} onSize={setSize} />
          </MacWindow>

          <MacWindow
            label="Command guide window"
            title="Command guide"
            active={false}
            className={`win-in hidden w-full ${
              zoomed ? "lg:hidden" : "lg:flex"
            } lg:w-[22rem] lg:shrink-0`}
          >
            {sideBody}
          </MacWindow>
        </div>
      </div>

      <GuideSheet
        open={sheetOpen}
        onClose={closeSheet}
        title={activeSide === "project" ? "Project" : "Command guide"}
      >
        {sideBody}
      </GuideSheet>
    </main>
  );
}
