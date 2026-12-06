"use client";

import { useCallback, useState } from "react";
import {
  ModeLink,
  useModeTransition,
} from "@/components/shared/ModeTransition";
import type { Effect } from "@/lib/terminal/types";
import { CommandGuide } from "./CommandGuide";
import { download, openUrl } from "./effects";
import { MacWindow } from "./MacWindow";
import { ProjectPanel } from "./ProjectPanel";
import { Terminal, type TerminalSize } from "./Terminal";
import { useTerminal } from "./useTerminal";

type Side = "guide" | "project";
type MobileView = "terminal" | "side";

const tab = (active: boolean) =>
  `px-4 py-2 text-xs transition-colors ${
    active
      ? "border-b border-dev-accent text-dev-bright"
      : "border-b border-transparent text-dev-dim hover:text-dev-fg"
  }`;

export function DeveloperExperience() {
  const go = useModeTransition();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [side, setSide] = useState<Side>("guide");
  const [mobileView, setMobileView] = useState<MobileView>("terminal");
  const [zoomed, setZoomed] = useState(false);
  const [size, setSize] = useState<TerminalSize | null>(null);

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

  const activeSide: Side =
    side === "project" && projectId ? "project" : "guide";

  return (
    <div className="dev-root dev-desktop flex h-dvh flex-col font-ui text-dev-fg">
      <header className="flex shrink-0 items-center justify-between px-5 py-3 text-xs text-dev-dim">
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
            className={`${mobileView === "terminal" ? "flex" : "hidden"} min-w-0 flex-1 lg:flex`}
          >
            <Terminal terminal={terminal} onSize={setSize} />
          </MacWindow>

          <MacWindow
            label="Command guide window"
            title="Command guide"
            active={false}
            className={`${mobileView === "side" ? "flex" : "hidden"} w-full ${
              zoomed ? "lg:hidden" : "lg:flex"
            } lg:w-[22rem] lg:shrink-0`}
          >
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
              role="tabpanel"
              className="dev-scroll min-h-0 flex-1 overflow-y-auto bg-dev-panel"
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
          </MacWindow>
        </div>
      </div>

      <nav
        aria-label="View"
        className="flex shrink-0 border-t border-dev-line bg-dev-panel text-xs lg:hidden"
      >
        <button
          type="button"
          aria-pressed={mobileView === "terminal"}
          onClick={() => setMobileView("terminal")}
          className={`flex-1 py-3 ${mobileView === "terminal" ? "text-dev-bright" : "text-dev-dim"}`}
        >
          Terminal
        </button>
        <button
          type="button"
          aria-pressed={mobileView === "side"}
          onClick={() => setMobileView("side")}
          className={`flex-1 py-3 ${mobileView === "side" ? "text-dev-bright" : "text-dev-dim"}`}
        >
          Guide{projectId ? " · project •" : ""}
        </button>
      </nav>
    </div>
  );
}
