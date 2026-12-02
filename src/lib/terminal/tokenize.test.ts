import { describe, expect, it } from "vitest";
import { parseArgs, tokenize } from "./tokenize";

const tokens = (input: string): string[] => {
  const result = tokenize(input);
  if (!result.ok) throw new Error(result.error);
  return result.tokens;
};

const spec = { featured: "bool", stack: "value" } as const;

describe("tokenize", () => {
  it("splits on whitespace and trims", () => {
    expect(tokens("  projects   --featured ")).toEqual([
      "projects",
      "--featured",
    ]);
  });

  it("returns no tokens for blank input", () => {
    expect(tokens("   ")).toEqual([]);
  });

  it("keeps double-quoted text together", () => {
    expect(tokens('projects --stack "Tailwind CSS"')).toEqual([
      "projects",
      "--stack",
      "Tailwind CSS",
    ]);
  });

  it("supports single quotes", () => {
    expect(tokens("open 'my project'")).toEqual(["open", "my project"]);
  });

  it("supports escaped quotes inside double quotes", () => {
    expect(tokens('echo "say \\"hi\\""')).toEqual(["echo", 'say "hi"']);
  });

  it("keeps an empty quoted argument", () => {
    expect(tokens('open ""')).toEqual(["open", ""]);
  });

  it("joins a flag with a quoted value", () => {
    expect(tokens('--stack="Next.js"')).toEqual(["--stack=Next.js"]);
  });

  it("supports a backslash-escaped space", () => {
    expect(tokens("open my\\ project")).toEqual(["open", "my project"]);
  });

  it("reports an unterminated quote", () => {
    expect(tokenize('open "abc')).toEqual({
      ok: false,
      error: "unterminated double quote",
    });
    expect(tokenize("open 'abc")).toEqual({
      ok: false,
      error: "unterminated single quote",
    });
  });
});

describe("parseArgs", () => {
  it("separates positionals from flags", () => {
    expect(parseArgs(["--featured", "x"], spec)).toEqual({
      ok: true,
      args: { positional: ["x"], flags: { featured: true } },
    });
  });

  it("reads a value flag as two tokens", () => {
    expect(parseArgs(["--stack", "Next.js"], spec)).toEqual({
      ok: true,
      args: { positional: [], flags: { stack: "Next.js" } },
    });
  });

  it("reads a value flag as --name=value", () => {
    expect(parseArgs(["--stack=Next.js"], spec)).toEqual({
      ok: true,
      args: { positional: [], flags: { stack: "Next.js" } },
    });
  });

  it("rejects unknown long options", () => {
    expect(parseArgs(["--nope"], spec)).toEqual({
      ok: false,
      error: "unknown option --nope",
    });
  });

  it("rejects unknown short options", () => {
    expect(parseArgs(["-x"], spec)).toEqual({
      ok: false,
      error: "unknown option -x",
    });
  });

  it("requires a value for value flags", () => {
    expect(parseArgs(["--stack"], spec)).toEqual({
      ok: false,
      error: "option --stack requires a value",
    });
  });

  it("does not swallow the next flag as a value", () => {
    expect(parseArgs(["--stack", "--featured"], spec)).toEqual({
      ok: false,
      error: "option --stack requires a value",
    });
  });

  it("rejects a value on a boolean flag", () => {
    expect(parseArgs(["--featured=yes"], spec)).toEqual({
      ok: false,
      error: "option --featured does not take a value",
    });
  });

  it("treats everything after -- as positional", () => {
    expect(parseArgs(["--", "--featured"], spec)).toEqual({
      ok: true,
      args: { positional: ["--featured"], flags: {} },
    });
  });
});
