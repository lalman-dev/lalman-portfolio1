// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { portfolio } from "@/data/portfolio";
import { Terminal } from "./Terminal";
import { useTerminal } from "./useTerminal";

function Harness() {
  const terminal = useTerminal(() => {});
  return <Terminal terminal={terminal} />;
}

const log = () => screen.getByRole("log").textContent ?? "";
const input = () =>
  screen.getByLabelText("Terminal command input") as HTMLInputElement;

beforeEach(() => {
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
});

afterEach(cleanup);

describe("Terminal", () => {
  it("states that the session is simulated", () => {
    render(<Harness />);
    expect(document.body.textContent).toContain(
      "simulated session, not a real shell",
    );
  });
  it("runs a command on Enter and clears the input", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "whoami{Enter}");

    expect(log()).toContain("whoami");
    expect(log()).toContain(portfolio.profile.title);
    expect(input().value).toBe("");
  });

  it("shows a failing exit code for an unknown command", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "nope{Enter}");

    expect(log()).toContain("command not found: nope");
    expect(log()).toContain("lalman@portfolio ~ % nope");
  });

  it("recalls history with ArrowUp and restores the draft with ArrowDown", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "whoami{Enter}");
    await user.type(input(), "par");
    await user.keyboard("{ArrowUp}");
    expect(input().value).toBe("whoami");
    await user.keyboard("{ArrowDown}");
    expect(input().value).toBe("par");
  });

  it("completes with Tab", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "pro{Tab}");
    expect(input().value).toBe("projects ");
  });

  it("lists options when Tab is ambiguous", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "e{Tab}");
    expect(screen.getByRole("button", { name: "exit" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "experience" })).toBeTruthy();
  });

  it("clears the screen with Ctrl+L", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "whoami{Enter}");
    expect(log()).toContain("whoami");
    await user.keyboard("{Control>}l{/Control}");
    expect(log()).not.toContain("whoami");
  });

  it("interrupts the line with Ctrl+C", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "half typed");
    await user.keyboard("{Control>}c{/Control}");
    expect(log()).toContain("half typed^C");
    expect(input().value).toBe("");
  });

  it("lets keyboard users leave with Escape then Tab", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    input().focus();
    await user.keyboard("{Escape}{Tab}");
    expect(document.activeElement).not.toBe(input());
  });

  it("runs a command when a clickable segment is pressed", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getAllByRole("button", { name: "projects" })[0]);
    expect(log()).toContain("lalman@portfolio ~ % projects");
  });
});
