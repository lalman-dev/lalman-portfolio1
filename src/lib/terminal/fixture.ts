import { portfolio as real } from "@/data/portfolio";
import type { Portfolio } from "@/data/types";
import type { CommandResult, Context, Line } from "./types";

/** Stable test data, so tests do not break when portfolio content changes. */
const portfolio: Portfolio = {
  profile: {
    name: "Lalman",
    title: "Frontend-focused Full-Stack Developer",
    headline: "I build web apps end to end.",
    summary: "Self-taught developer with a civil engineering background.",
    location: "Dubai, UAE",
    email: "me@example.com",
    availability: "Available immediately",
  },
  about: {
    story: ["Story paragraph one.", "Story paragraph two."],
    approach: ["Keep state predictable."],
  },
  skills: [
    { id: "react", name: "React", group: "frontend" },
    { id: "nextjs", name: "Next.js", group: "frontend" },
    { id: "tailwind", name: "Tailwind CSS", group: "frontend" },
    { id: "mongodb", name: "MongoDB", group: "database" },
    { id: "git", name: "Git", group: "tools" },
  ],
  projects: [
    {
      id: "agent-visualizer",
      name: "Agent Visualizer",
      summary: "Visualizes agent runs.",
      category: "Interactive Systems",
      status: "personal",
      featured: true,
      role: "Design and development",
      skills: ["react"],
      liveUrl: "https://example.com/agent",
      details: { problem: "p", approach: "a", decisions: [] },
    },
    {
      id: "capital-governance-forum",
      name: "Capital Governance Forum",
      summary: "Event platform.",
      category: "Full-Stack",
      status: "take-home",
      featured: true,
      skills: ["nextjs", "tailwind"],
      details: { problem: "p", approach: "a", decisions: [] },
    },
    {
      id: "ryvo",
      name: "Ryvo",
      summary: "Vehicle booking.",
      category: "Full-Stack",
      status: "personal",
      featured: false,
      skills: ["nextjs", "mongodb"],
      githubUrl: "https://example.com/ryvo",
      details: { problem: "p", approach: "a", decisions: [] },
    },
    {
      id: "ai-resume-studio",
      name: "AI Resume Studio",
      summary: "Resume builder.",
      category: "Full-Stack",
      status: "personal",
      featured: false,
      skills: ["react", "mongodb"],
      details: { problem: "p", approach: "a", decisions: [] },
    },
  ],
  experience: [
    {
      id: "old",
      role: "Sales Associate",
      organization: "Acme",
      start: "2024-03",
      end: "2026-07",
      kind: "business",
      summary: "s",
      highlights: ["Worked with customers."],
    },
    {
      id: "new",
      role: "Frontend Intern",
      organization: "Beta",
      start: "2026-06",
      end: "present",
      kind: "engineering",
      summary: "s",
      highlights: [],
    },
  ],
  education: [
    { id: "deg", degree: "B.Tech, Civil Engineering", institution: "Some University", year: "2020" },
  ],
  social: [
    { id: "linkedin", label: "LinkedIn", url: "https://linkedin.com/in/x" },
    { id: "github", label: "GitHub", url: "https://github.com/x" },
    { id: "email", label: "Email", url: "mailto:me@example.com" },
  ],
  resume: { file: "/resume.pdf", fileName: "resume.pdf" },
  commands: real.commands,
};

export const ctx: Context = {
  portfolio,
  meta: {
    versions: { next: "16.0.0", react: "19.0.0" },
    build: "abc1234",
    uptimeMs: 134_000,
  },
};

export const text = (lines: Line[]): string =>
  lines.map((l) => l.map((s) => s.text).join("")).join("\n");

export const out = (r: CommandResult): string => text(r.lines);
