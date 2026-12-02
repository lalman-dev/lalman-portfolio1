import { describe, expect, it } from "vitest";
import { distance, normalize, pad, suggest } from "./text";

describe("distance", () => {
  it("computes classic edit distance", () => {
    expect(distance("kitten", "sitting")).toBe(3);
    expect(distance("", "abc")).toBe(3);
    expect(distance("same", "same")).toBe(0);
  });

  it("counts an adjacent transposition as one edit", () => {
    expect(distance("prjoects", "projects")).toBe(1);
    expect(distance("hlep", "help")).toBe(1);
  });
});

describe("suggest", () => {
  const commands = ["help", "projects", "skills", "about", "profile"];

  it("fixes a typo", () => {
    expect(suggest("projcts", commands)).toEqual(["projects"]);
    expect(suggest("hlep", commands)).toEqual(["help"]);
  });

  it("ranks prefix matches first", () => {
    expect(suggest("pro", commands)).toEqual(["profile", "projects"]);
  });

  it("returns nothing for unrelated input", () => {
    expect(suggest("zzzzzz", commands)).toEqual([]);
    expect(suggest("", commands)).toEqual([]);
  });

  it("respects the limit", () => {
    expect(suggest("p", commands, 1)).toHaveLength(1);
  });
});

describe("normalize", () => {
  it("strips punctuation and case", () => {
    expect(normalize("Next.js")).toBe("nextjs");
    expect(normalize("Tailwind CSS")).toBe("tailwindcss");
  });
});

describe("pad", () => {
  it("pads short text and leaves long text alone", () => {
    expect(pad("ab", 4)).toBe("ab  ");
    expect(pad("abcd", 2)).toBe("abcd");
  });
});
