export const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

// "top" is the hero; it is tracked but not shown as a nav link.
export const SECTION_IDS = ["top", ...SECTIONS.map((s) => s.id)] as const;
