import { describe, expect, it } from "vitest";
import { run } from "./engine";
import { ctx, out } from "./fixture";

describe("run: input handling", () => {
  it("does nothing for blank input", () => {
    expect(run("   ", ctx)).toEqual({ lines: [], effects: [], exitCode: 0 });
  });

  it("reports an unterminated quote with exit code 2", () => {
    const r = run('open "abc', ctx);
    expect(r.exitCode).toBe(2);
    expect(out(r)).toContain("unterminated double quote");
  });

  it("is case-insensitive for the command name", () => {
    expect(run("HELP", ctx).exitCode).toBe(0);
  });
});

describe("run: unknown commands", () => {
  it("returns 127 and suggests the closest command", () => {
    const r = run("projcts", ctx);
    expect(r.exitCode).toBe(127);
    expect(out(r)).toContain("command not found: projcts");
    expect(out(r)).toContain("projects");
  });

  it("falls back to default suggestions", () => {
    const r = run("zzzzzzzz", ctx);
    expect(r.exitCode).toBe(127);
    expect(out(r)).toContain("help");
  });

  it("refuses real shell commands with 126", () => {
    const r = run("rm -rf /", ctx);
    expect(r.exitCode).toBe(126);
    expect(out(r)).toContain("read-only");
    expect(r.effects).toEqual([]);
  });
});

describe("run: help", () => {
  it("lists every command from the data file", () => {
    const text = out(run("help", ctx));
    for (const c of ctx.portfolio.commands) expect(text).toContain(c.name);
  });

  it("shows usage and examples for one command, both ways", () => {
    const viaHelp = out(run("help projects", ctx));
    expect(viaHelp).toContain("usage: projects [--featured]");
    expect(viaHelp).toContain("projects --stack Next.js");
    expect(out(run("projects --help", ctx))).toBe(viaHelp);
  });

  it("fails for an unknown topic", () => {
    const r = run("help nope", ctx);
    expect(r.exitCode).toBe(1);
  });
});

describe("run: projects", () => {
  it("lists all projects", () => {
    const r = run("projects", ctx);
    expect(r.exitCode).toBe(0);
    const text = out(r);
    for (const p of ctx.portfolio.projects) expect(text).toContain(p.id);
    expect(text).toContain("4 projects");
  });

  it("filters to featured", () => {
    const text = out(run("projects --featured", ctx));
    expect(text).toContain("agent-visualizer");
    expect(text).not.toContain("ryvo");
    expect(text).toContain("2 projects (featured)");
  });

  it("filters by technology name, id and --flag=value", () => {
    for (const input of [
      "projects --stack Next.js",
      "projects --stack nextjs",
      "projects --stack=next.js",
    ]) {
      const text = out(run(input, ctx));
      expect(text).toContain("ryvo");
      expect(text).toContain("capital-governance-forum");
      expect(text).not.toContain("agent-visualizer");
    }
  });

  it("handles quoted multi-word technologies", () => {
    expect(out(run('projects --stack "Tailwind CSS"', ctx))).toContain("capital-governance-forum");
  });

  it("combines filters", () => {
    const text = out(run("projects --featured --stack nextjs", ctx));
    expect(text).toContain("capital-governance-forum");
    expect(text).not.toContain("ryvo");
  });

  it("explains an unknown technology and suggests one", () => {
    const r = run("projects --stack reakt", ctx);
    expect(r.exitCode).toBe(1);
    expect(out(r)).toContain("unknown technology 'reakt'");
    expect(out(r)).toContain("React");
  });

  it("says so when a known technology has no projects", () => {
    const r = run("projects --stack git", ctx);
    expect(r.exitCode).toBe(0);
    expect(out(r)).toContain("no projects match");
  });

  it("returns exit code 2 with usage for bad options", () => {
    const r = run("projects --nope", ctx);
    expect(r.exitCode).toBe(2);
    expect(out(r)).toContain("unknown option --nope");
    expect(out(r)).toContain("usage: projects");
  });

  it("makes project ids clickable", () => {
    const r = run("projects", ctx);
    const segments = r.lines.flat();
    expect(segments.find((s) => s.text === "ryvo")?.run).toBe("open ryvo");
  });
});

describe("run: open", () => {
  it("opens an exact id and emits an effect", () => {
    const r = run("open ryvo", ctx);
    expect(r.exitCode).toBe(0);
    expect(r.effects).toEqual([{ type: "open-project", id: "ryvo" }]);
    expect(out(r)).toContain("Vehicle booking.");
  });

  it("accepts a unique prefix", () => {
    expect(run("open capital", ctx).effects).toEqual([
      { type: "open-project", id: "capital-governance-forum" },
    ]);
  });

  it("accepts the project name", () => {
    expect(run('open "Agent Visualizer"', ctx).effects).toEqual([
      { type: "open-project", id: "agent-visualizer" },
    ]);
  });

  it("refuses an ambiguous prefix and lists the matches", () => {
    const r = run("open a", ctx);
    expect(r.exitCode).toBe(1);
    expect(r.effects).toEqual([]);
    expect(out(r)).toContain("matches 2 projects");
    expect(out(r)).toContain("agent-visualizer");
    expect(out(r)).toContain("ai-resume-studio");
  });

  it("suggests ids for a typo", () => {
    const r = run("open rvyo", ctx);
    expect(r.exitCode).toBe(1);
    expect(out(r)).toContain("no project 'rvyo'");
    expect(out(r)).toContain("ryvo");
  });

  it("requires an argument", () => {
    const r = run("open", ctx);
    expect(r.exitCode).toBe(2);
    expect(out(r)).toContain("usage: open <project-id>");
  });

  it("treats an empty argument as missing", () => {
    expect(run('open ""', ctx).exitCode).toBe(2);
  });
});

describe("run: profile commands", () => {
  it("whoami", () => {
    const text = out(run("whoami", ctx));
    expect(text).toContain("Lalman");
    expect(text).toContain("Dubai, UAE");
  });

  it("about includes the story and approach", () => {
    const text = out(run("about", ctx));
    expect(text).toContain("Story paragraph two.");
    expect(text).toContain("Keep state predictable.");
  });

  it("skills groups technologies and shows usage counts", () => {
    const text = out(run("skills", ctx));
    expect(text).toContain("Interface");
    expect(text).toContain("Next.js (2)");
    expect(text).toContain("Tooling");
  });

  it("experience lists newest first", () => {
    const text = out(run("experience", ctx));
    expect(text.indexOf("Frontend Intern")).toBeLessThan(text.indexOf("Sales Associate"));
    expect(text).toContain("Jun 2026 – Present");
  });

  it("education", () => {
    const text = out(run("education", ctx));
    expect(text).toContain("B.Tech, Civil Engineering");
    expect(text).toContain("Some University, 2020");
  });

  it("contact exposes the email as a link", () => {
    const r = run("contact", ctx);
    const email = r.lines.flat().find((s) => s.text === "me@example.com");
    expect(email?.href).toBe("mailto:me@example.com");
    expect(out(r)).toContain("Available immediately");
  });
});

describe("run: effects", () => {
  it("cv downloads the resume", () => {
    expect(run("cv", ctx).effects).toEqual([
      { type: "download", file: "/resume.pdf", fileName: "resume.pdf" },
    ]);
  });

  it("github and linkedin open urls", () => {
    expect(run("github", ctx).effects).toEqual([
      { type: "open-url", url: "https://github.com/x" },
    ]);
    expect(run("linkedin", ctx).effects).toEqual([
      { type: "open-url", url: "https://linkedin.com/in/x" },
    ]);
  });

  it("clear emits a clear effect and no lines", () => {
    expect(run("clear", ctx)).toEqual({
      lines: [],
      effects: [{ type: "clear" }],
      exitCode: 0,
    });
  });

  it("exit switches back to standard mode", () => {
    expect(run("exit", ctx).effects).toEqual([
      { type: "switch-mode", mode: "standard" },
    ]);
  });
});

describe("run: sudo", () => {
  it("hire drafts an email", () => {
    const r = run("sudo hire lalman", ctx);
    expect(r.exitCode).toBe(0);
    expect(out(r)).toContain("permission granted");
    expect(r.effects).toEqual([
      { type: "open-url", url: "mailto:me@example.com?subject=Let's%20talk" },
    ]);
  });

  it("is case-insensitive", () => {
    expect(run("SUDO Hire LALMAN", ctx).effects).toHaveLength(1);
  });

  it("denies anything else", () => {
    const r = run("sudo rm -rf /", ctx);
    expect(r.exitCode).toBe(1);
    expect(out(r)).toContain("not in the sudoers file");
    expect(r.effects).toEqual([]);
  });

  it("prints usage when called alone", () => {
    expect(run("sudo", ctx).exitCode).toBe(2);
  });
});

describe("run: ls", () => {
  it("lists the top level", () => {
    const text = out(run("ls", ctx));
    expect(text).toContain("projects/");
    expect(text).toContain("about.md");
    expect(text).toContain("resume.pdf");
  });

  it("lists project ids", () => {
    expect(out(run("ls projects", ctx))).toContain("capital-governance-forum");
    expect(out(run("ls projects/", ctx))).toContain("ryvo");
  });

  it("fails like ls for a missing path", () => {
    const r = run("ls nope", ctx);
    expect(r.exitCode).toBe(2);
    expect(out(r)).toContain("No such file or directory");
  });
});

describe("run: neofetch", () => {
  it("shows real runtime facts when provided", () => {
    const text = out(run("neofetch", ctx));
    expect(text).toContain("lalman@portfolio");
    expect(text).toContain("Next.js 16.0.0");
    expect(text).toContain("React 19.0.0");
    expect(text).toContain("abc1234");
    expect(text).toContain("2m 14s");
    expect(text).toContain("Projects  4");
  });

  it("omits facts it does not have", () => {
    const text = out(run("neofetch", { ...ctx, meta: {} }));
    expect(text).not.toContain("Build");
    expect(text).not.toContain("Uptime");
    expect(text).not.toContain("Next.js");
  });
});
