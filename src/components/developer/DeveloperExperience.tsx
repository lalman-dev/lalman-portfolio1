"use client";

import { useCallback, useState } from "react";
import { ModeLink, useModeTransition } from "@/components/shared/ModeTransition";
import type { Effect } from "@/lib/terminal/types";
import { CommandGuide } from "./CommandGuide";
import { download, openUrl } from "./effects";
import { ProjectPanel } from "./ProjectPanel";
import { StatusBar } from "./StatusBar";
import { Terminal } from "./Terminal";
import { useTerminal } from "./useTerminal";

type Side = "guide" | "project";
type MobileView = "terminal" | "side";

const tab = (active: boolean) =>
  `px-4 py-2.5 text-xs transition-colors ${
    active
      ? "border-b border-dev-accent text-dev-accent"
      : "border-b border-transparent text-dev-dim hover:text-dev-fg"
  }`;

export function DeveloperExperience() {
  const go = useModeTransition();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [side, setSide] = useState<Side>("guide");
  const [mobileView, setMobileView] = useState<MobileView>("terminal");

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
    setMobileView("terminal");
    terminal.run(command);
  };

  const activeSide: Side = side === "project" && projectId ? "project" : "guide";

  return (
    <div className="dev-root flex h-dvh flex-col bg-dev-bg font-mono text-dev-fg">
      <header className="flex items-center justify-between border-b border-dev-line px-4 py-2.5 text-xs">
        <p className="text-dev-bright">
          lalman.dev<span className="text-dev-dim"> / developer</span>
        </p>
        <ModeLink
          to="standard"
          className="text-dev-dim transition-colors hover:text-dev-accent"
        >
          ← standard mode
        </ModeLink>
      </header>

      <div className="flex min-h-0 flex-1">
        <main
          className={`${mobileView === "terminal" ? "flex" : "hidden"} min-w-0 flex-1 flex-col lg:flex`}
        >
          <Terminal terminal={terminal} />
        </main>

        <aside
          aria-label="Guide and documents"
          className={`${mobileView === "side" ? "flex" : "hidden"} w-full flex-col border-l border-dev-line bg-dev-panel/40 lg:flex lg:w-[24rem] lg:shrink-0`}
        >
          <div role="tablist" aria-label="Side panel" className="flex border-b border-dev-line">
            <button
              type="button"
              role="tab"
              aria-selected={activeSide === "guide"}
              onClick={() => setSide("guide")}
              className={tab(activeSide === "guide")}
            >
              guide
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

          <div className="dev-scroll min-h-0 flex-1 overflow-y-auto" role="tabpanel">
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
        </aside>
      </div>

      <nav
        aria-label="View"
        className="flex border-t border-dev-line text-xs lg:hidden"
      >
        <button
          type="button"
          aria-pressed={mobileView === "terminal"}
          onClick={() => setMobileView("terminal")}
          className={`flex-1 py-3 ${mobileView === "terminal" ? "text-dev-accent" : "text-dev-dim"}`}
        >
          terminal
        </button>
        <button
          type="button"
          aria-pressed={mobileView === "side"}
          onClick={() => setMobileView("side")}
          className={`flex-1 py-3 ${mobileView === "side" ? "text-dev-accent" : "text-dev-dim"}`}
        >
          guide{projectId ? " · project •" : ""}
        </button>
      </nav>

      <StatusBar lastExit={terminal.lastExit} />
    </div>
  );
}
