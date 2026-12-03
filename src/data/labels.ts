import type { SkillGroup } from "./types";

/** Display order and names for skill groups. Shared by the Stack section and the terminal. */
export const SKILL_LAYERS: { group: SkillGroup; label: string }[] = [
  { group: "frontend", label: "Interface" },
  { group: "backend", label: "Server" },
  { group: "database", label: "Data" },
  { group: "ai", label: "AI" },
  { group: "tools", label: "Tooling" },
];
