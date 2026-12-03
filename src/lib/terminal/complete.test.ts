import { describe, expect, it } from "vitest";
import { complete } from "./complete";
import { ctx } from "./fixture";

describe("complete", () => {
  it("completes a unique command and adds a space", () => {
    expect(complete("pro", ctx)).toEqual({ value: "projects ", options: ["projects"] });
  });

  it("lists options when ambiguous and extends the shared prefix", () => {
    const r = complete("e", ctx);
    expect(r.options).toEqual(["education", "exit", "experience"]);
    expect(r.value).toBe("e");

    const s = complete("ex", ctx);
    expect(s.options).toEqual(["exit", "experience"]);
    expect(s.value).toBe("ex");

    const c = complete("cl", ctx);
    expect(c.value).toBe("clear ");
  });

  it("offers every command for empty input", () => {
    expect(complete("", ctx).options.length).toBeGreaterThan(10);
  });

  it("completes flags", () => {
    expect(complete("projects --s", ctx).value).toBe("projects --stack ");
    expect(complete("projects --", ctx).options).toEqual(["--featured", "--stack"]);
  });

  it("completes technology ids after --stack", () => {
    expect(complete("projects --stack ne", ctx).value).toBe("projects --stack nextjs ");
  });

  it("completes project ids for open", () => {
    expect(complete("open ry", ctx).value).toBe("open ryvo ");
    expect(complete("open a", ctx).options).toEqual(["agent-visualizer", "ai-resume-studio"]);
  });

  it("completes the extended prefix of several ids", () => {
    const r = complete("open ag", ctx);
    expect(r.value).toBe("open agent-visualizer ");
  });

  it("completes help topics", () => {
    expect(complete("help ab", ctx).value).toBe("help about ");
  });

  it("completes sudo arguments in order", () => {
    expect(complete("sudo h", ctx).value).toBe("sudo hire ");
    expect(complete("sudo hire l", ctx).value).toBe("sudo hire lalman ");
  });

  it("does not complete a second positional for open", () => {
    expect(complete("open ryvo ", ctx)).toEqual({ value: "open ryvo ", options: [] });
  });

  it("leaves unknown commands and quoted input alone", () => {
    expect(complete("nope x", ctx)).toEqual({ value: "nope x", options: [] });
    expect(complete('open "ry', ctx)).toEqual({ value: 'open "ry', options: [] });
  });
});
