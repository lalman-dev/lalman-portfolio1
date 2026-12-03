import { describe, expect, it } from "vitest";
import { portfolio } from "@/data/portfolio";
import { REGISTRY } from "./commands";

describe("command registry vs portfolio.commands", () => {
  const dataWords = portfolio.commands.map((c) => c.name.split(" ")[0]);

  it("has a handler for every documented command", () => {
    for (const word of dataWords) {
      expect(REGISTRY.has(word), `missing handler for "${word}"`).toBe(true);
    }
  });

  it("documents every handler", () => {
    for (const name of REGISTRY.keys()) {
      expect(dataWords, `"${name}" is not in portfolio.commands`).toContain(name);
    }
  });

  it("has unique command names", () => {
    const names = portfolio.commands.map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("gives every command a description and an example", () => {
    for (const c of portfolio.commands) {
      expect(c.description.length, c.name).toBeGreaterThan(0);
      expect(c.examples.length, c.name).toBeGreaterThan(0);
    }
  });

  it("uses examples that start with their own command", () => {
    for (const c of portfolio.commands) {
      const word = c.name.split(" ")[0];
      for (const example of c.examples) {
        expect(example.startsWith(word), `${c.name}: ${example}`).toBe(true);
      }
    }
  });
});
