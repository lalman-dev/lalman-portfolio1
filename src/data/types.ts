export type ProjectStatus =
  | "client"
  | "personal"
  | "take-home"
  | "assignment"
  | "wip";

export type SkillGroup = "frontend" | "backend" | "database" | "ai" | "tools";

export interface Skill {
  id: string; // stable, e.g. "nextjs"; projects reference this
  name: string; // display name, e.g. "Next.js"
  group: SkillGroup;
}

export interface ProjectDetails {
  problem: string;
  approach: string;
  decisions: string[];
  challenges?: string[];
}

export interface Project {
  id: string; // kebab-case, also used by the terminal: `open <id>`
  name: string;
  summary: string;
  category: string;
  status: ProjectStatus;
  featured: boolean;
  role?: string;
  skills: string[]; // Skill ids
  image?: string; // path under /public
  liveUrl?: string;
  githubUrl?: string;
  details: ProjectDetails;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  start: string; // "YYYY-MM"
  end: string | "present";
  kind: "engineering" | "business";
  summary: string;
  highlights: string[];
}

export interface Education {
  id: string;
  degree: string;
  institution?: string;
  year?: string;
}

export interface Profile {
  name: string;
  title: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
  image?: string;
  availability?: string;
}

export interface About {
  story: string[]; // paragraphs
  approach: string[];
}

export interface SocialLink {
  id: "github" | "linkedin" | "x" | "email";
  label: string;
  url: string;
}

export interface Resume {
  file: string; // e.g. "/lalman-resume.pdf"
  fileName: string;
}

export type CommandCategory = "explore" | "work" | "links" | "fun";

export interface CommandDef {
  name: string;
  description: string; // plain English, shown in the Command Guide
  examples: string[];
  category: CommandCategory;
}

export interface Portfolio {
  profile: Profile;
  about: About;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  social: SocialLink[];
  resume: Resume;
  commands: CommandDef[];
}
