// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const go = vi.fn();

vi.mock("@/components/shared/ModeTransition", () => ({
  useModeTransition: () => go,
  ModeLink: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={`/?to=${to}`}>{children}</a>
  ),
}));

import { DeveloperExperience } from "./DeveloperExperience";

beforeEach(() => {
  go.mockClear();
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
});

afterEach(cleanup);

describe("DeveloperExperience", () => {
  it("renders the terminal window and the command guide window", () => {
    render(<DeveloperExperience />);
    expect(
      screen.getByRole("region", { name: "Terminal window" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("region", { name: "Command guide window" }),
    ).toBeTruthy();
    expect(screen.getByText("lalman — -zsh")).toBeTruthy();
  });

  it("returns to Standard mode with the red light", async () => {
    const user = userEvent.setup();
    render(<DeveloperExperience />);
    await user.click(
      screen.getByRole("button", {
        name: "Close window and return to Standard mode",
      }),
    );
    expect(go).toHaveBeenCalledWith("standard");
  });

  it("zooms the terminal with the green light and brings the guide back", async () => {
    const user = userEvent.setup();
    render(<DeveloperExperience />);
    const guide = () =>
      screen.getByRole("region", { name: "Command guide window" });

    expect(guide().className).toContain("lg:flex");
    await user.click(screen.getByRole("button", { name: "Zoom the terminal" }));
    expect(guide().className).toContain("lg:hidden");
    await user.click(
      screen.getByRole("button", { name: "Show the command guide" }),
    );
    expect(guide().className).toContain("lg:flex");
  });

  it("keeps the yellow light static", () => {
    render(<DeveloperExperience />);
    expect(screen.queryByRole("button", { name: /minimi/i })).toBeNull();
  });

  it("runs a command from the guide window", async () => {
    const user = userEvent.setup();
    render(<DeveloperExperience />);
    const guide = screen.getByRole("region", { name: "Command guide window" });
    await user.click(within(guide).getByRole("button", { name: /whoami/ }));
    expect(screen.getByRole("log").textContent).toContain("whoami");
  });
});
