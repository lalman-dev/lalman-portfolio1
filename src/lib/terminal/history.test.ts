import { describe, expect, it } from "vitest";
import { History } from "./history";

describe("History", () => {
  it("returns null when empty", () => {
    const h = new History();
    expect(h.prev("")).toBeNull();
    expect(h.next()).toBeNull();
  });

  it("walks back and restores the unsent draft", () => {
    const h = new History();
    h.push("help");
    h.push("projects");

    expect(h.prev("par")).toBe("projects");
    expect(h.prev("projects")).toBe("help");
    expect(h.prev("help")).toBe("help");
    expect(h.next()).toBe("projects");
    expect(h.next()).toBe("par");
    expect(h.next()).toBeNull();
  });

  it("ignores blanks and consecutive duplicates", () => {
    const h = new History();
    h.push("help");
    h.push("   ");
    h.push("help");
    h.push("skills");
    expect(h.list()).toEqual(["help", "skills"]);
  });

  it("stops browsing after a push", () => {
    const h = new History();
    h.push("help");
    h.prev("");
    h.push("skills");
    expect(h.next()).toBeNull();
    expect(h.prev("")).toBe("skills");
  });

  it("keeps only the newest entries up to the limit", () => {
    const h = new History(2);
    h.push("a");
    h.push("b");
    h.push("c");
    expect(h.list()).toEqual(["b", "c"]);
  });
});
