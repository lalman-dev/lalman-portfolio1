import type { Portfolio, Project, ProjectStatus, Skill } from "./types";

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  client: "Client Project",
  personal: "Personal Project",
  "take-home": "Take-Home Assignment",
  assignment: "Project Assignment",
  wip: "In Progress",
};

export const portfolio: Portfolio = {
  profile: {
    name: "Lalman",
    title: "Frontend-focused Full-Stack Developer",
    headline:
      "I build web apps end to end, with the most care on the interface.",
    summary:
      "Self-taught developer with a civil engineering background. I work mostly in React, Next.js and TypeScript, with Node.js and MongoDB behind them, and I have built interfaces on top of OpenAI and Anthropic APIs.",
    location: "Dubai, UAE",
    email: "lalman.dev7@gmail.com",
    image: "/images/lalman-hero.webp",
    availability: "Available immediately",
  },

  about: {
    story: [
      "I started in civil engineering, where you learn to think about constraints, load and failure before anything gets built. That habit followed me into software.",
      "Before writing code for a living, I worked in sales at an edtech company. Talking to customers and answering for a target taught me to communicate clearly and to take responsibility for results.",
      "I started teaching myself web development in 2024, while still working in sales: HTML and CSS first, then React, TypeScript and Next.js, then Node.js and MongoDB. Most of what I know comes from shipping projects and fixing what broke.",
    ],
    approach: [
      "Semantic HTML, keyboard support and sensible loading and error states are the baseline, not polish.",
      "I choose server or client rendering per page, based on what the page needs.",
      "I like keeping state predictable, and I document the decisions I make.",
    ],
  },

  skills: [
    { id: "react", name: "React", group: "frontend" },
    { id: "nextjs", name: "Next.js", group: "frontend" },
    { id: "typescript", name: "TypeScript", group: "frontend" },
    { id: "javascript", name: "JavaScript", group: "frontend" },
    { id: "tailwind", name: "Tailwind CSS", group: "frontend" },
    { id: "framer-motion", name: "Framer Motion", group: "frontend" },
    { id: "redux-toolkit", name: "Redux Toolkit", group: "frontend" },
    { id: "vite", name: "Vite", group: "frontend" },
    { id: "nodejs", name: "Node.js", group: "backend" },
    { id: "express", name: "Express", group: "backend" },
    { id: "rest-api", name: "REST APIs", group: "backend" },
    { id: "auth-js", name: "Auth.js", group: "backend" },
    { id: "jwt", name: "JWT", group: "backend" },
    { id: "supabase", name: "Supabase", group: "backend" },
    { id: "stripe", name: "Stripe", group: "backend" },
    { id: "mongodb", name: "MongoDB", group: "database" },
    { id: "postgresql", name: "PostgreSQL", group: "database" },
    { id: "drizzle", name: "Drizzle ORM", group: "database" },
    { id: "openai", name: "OpenAI API", group: "ai" },
    { id: "anthropic", name: "Anthropic API", group: "ai" },
    { id: "gemini", name: "Gemini API", group: "ai" },
    { id: "git", name: "Git", group: "tools" },
    { id: "github", name: "GitHub", group: "tools" },
    { id: "vercel", name: "Vercel", group: "tools" },
    { id: "postman", name: "Postman", group: "tools" },
    { id: "vitest", name: "Vitest", group: "tools" },
    { id: "playwright", name: "Playwright", group: "tools" },
  ],

  projects: [
    {
      id: "agent-visualizer",
      name: "Agent Visualizer",
      summary:
        "A demo that visualizes a multi-agent AI workflow: parallel tasks, retries and streaming output shown as live execution state.",
      category: "Interactive Systems",
      status: "personal",
      featured: true,
      role: "Design and development",
      skills: ["react", "typescript", "tailwind", "vite"],
      image: "/images/projects/agent-visualizer.jpg",
      lighthouse: {
        performance: 100,
        accessibility: 96,
        bestPractices: 100,
        seo: 97,
        agenticBrowsing: "2/2",
      },
      liveUrl: "https://agent-visualizer.vercel.app/",
      githubUrl: "https://github.com/lalman-dev/agent-visualizer",
      details: {
        problem:
          "Multi-agent workflows are hard to follow: parallel tasks, retries and streamed output leave you guessing what the system is doing.",
        approach:
          "A reducer-based state machine simulates the agent run, and an event-sourced replay engine lets you replay it, with a DAG view built on dagre. The agent itself is simulated.",
        decisions: [
          "A pure reducer models parallel task groups, retries and cancellations as event transitions, so the UI always matches execution order.",
          "State is derived by replaying an append-only event log through that same reducer.",
        ],
      },
    },
    {
      id: "capital-governance-forum",
      name: "Capital Governance Forum",
      summary:
        "Event site and registration platform for a Capital Governance Forum roundtable in the UAE, with an AI-generated decision brief.",
      category: "Full-Stack",
      status: "take-home",
      featured: true,
      role: "Designed and built it for a hiring assignment",
      skills: [
        "nextjs",
        "typescript",
        "tailwind",
        "framer-motion",
        "supabase",
        "postgresql",
        "drizzle",
        "gemini",
        "vitest",
        "playwright",
      ],
      image: "/images/projects/capital-governance-forum.jpg",
      liveUrl: "https://capital-governance-forum.vercel.app",
      lighthouse: {
        performance: 99,
        accessibility: 97,
        bestPractices: 100,
        seo: 100,
      },
      details: {
        problem:
          "The brief asked for a landing page with one AI-powered feature. I extended it into a small full-stack platform.",
        approach:
          "Registration with an admin review workflow, an email outbox, and a Gemini-based decision brief page.",
        decisions: [
          "Supabase Auth with an admin allowlist protects the review workflow.",
          "PostgreSQL with Drizzle for registrations.",
          "Vitest for unit tests, Playwright with axe for end-to-end and accessibility checks.",
        ],
      },
    },
    {
      id: "ryvo",
      name: "Ryvo",
      summary:
        "A vehicle booking platform: browse 28 vehicles across 7 categories, sign in, then book and cancel with date range and pickup location.",
      category: "Full-Stack",
      status: "personal",
      featured: true,
      role: "Design and development",
      skills: [
        "nextjs",
        "typescript",
        "mongodb",
        "auth-js",
        "stripe",
        "jwt",
        "tailwind",
        "framer-motion",
        "vercel",
      ],
      image: "/images/projects/ryvo.jpg",
      lighthouse: {
        performance: 100,
        accessibility: 95,
        bestPractices: 100,
        seo: 100,
        agenticBrowsing: "2/2",
      },
      liveUrl: "https://ryvo-lux.vercel.app/",
      githubUrl: "https://github.com/lalman-dev/ryvo",
      details: {
        problem:
          "Booking demos often fake auth and skip persistence. I wanted real accounts, a real database and a full booking lifecycle.",
        approach:
          "Next.js App Router with MongoDB, Google OAuth and email/password sign-in. Stripe test payments are in progress.",
        decisions: [
          "Auth.js v5 with JWT sessions, bcrypt-hashed credentials, and booking APIs that check ownership on the server.",
          "App Router route groups separate auth pages from the main app.",
          "Server components fetch vehicle data and pass it to a client booking form.",
          "Dark and light themes run on CSS custom properties.",
        ],
      },
    },
    {
      id: "ai-resume-studio",
      name: "AI Resume Studio",
      summary:
        "A multi-step resume builder with sign-in and OpenAI-generated content, streamed to the editor.",
      category: "Full-Stack",
      status: "personal",
      featured: false,
      role: "Design and development",
      skills: [
        "react",
        "typescript",
        "redux-toolkit",
        "nodejs",
        "express",
        "mongodb",
        "openai",
        "jwt",
      ],
      image: "/images/projects/ai-resume-studio.jpg",
      lighthouse: {
        performance: 100,
        accessibility: 95,
        bestPractices: 100,
        seo: 100,
        agenticBrowsing: "2/2",
      },
      liveUrl: "https://ai-resume-studio-snowy.vercel.app/",
      githubUrl: "https://github.com/lalman-dev/AI-Resume-Studio",
      details: {
        problem:
          "Multi-step forms lose data when state is fragile. I wanted a flow that survives going back and forth.",
        approach:
          "React with Redux Toolkit for step state, JWT auth with protected routes, and OpenAI generation with streaming and retries.",
        decisions: [
          "Redux Toolkit keeps multi-step form state predictable.",
          "A single global Axios interceptor fixed inconsistent JWT handling across 12 API routes.",
        ],
        challenges: [
          "A v2 pass fixed 15+ client-side and 8 server-side issues across seven staged sessions.",
        ],
      },
    },
    {
      id: "hacker-news-portal",
      name: "Hacker News Reader",
      summary:
        "A performance-first Hacker News reader with a deliberate SSR/CSR split per page: server-rendered content for a fast first paint, client-side search to skip server round trips.",
      category: "Frontend",
      status: "personal",
      featured: false,
      role: "Design and development",
      skills: [
        "nextjs",
        "react",
        "typescript",
        "tailwind",
        "framer-motion",
        "rest-api",
      ],
      image: "/images/projects/hacker-news-portal.jpg",
      lighthouse: {
        performance: 99,
        accessibility: 97,
        bestPractices: 100,
        seo: 100,
      },
      liveUrl: "https://hn-news-two.vercel.app/",
      githubUrl: "https://github.com/lalman-dev/hn-news",
      details: {
        problem:
          "A good test of rendering strategy: fast first load and SEO on one side, rich client interaction on the other, over a third-party API that is not always reliable.",
        approach:
          "Server rendering for the first load, client state for search, pagination and filters, and loading and error states that absorb API hiccups.",
        decisions: [
          "SSR for content, CSR for search, chosen per page rather than per app.",
          "Recursive comment threads with correct ARIA announcements at every nesting depth.",
        ],
      },
    },
    {
      id: "sunrise-furniture",
      name: "Sunrise Furniture",
      summary: "Website for a furniture retailer, delivered in April 2026.",
      category: "Client Website",
      status: "client",
      featured: false,
      role: "Independent web developer",
      skills: [],
      image: "/images/projects/sunrise-furniture.jpg",
      liveUrl: "https://www.sunrisefurnitures.com/",
      details: {
        problem: "A furniture retailer needed a website for its business.",
        approach: "Responsive, business-focused layouts.",
        decisions: [],
      },
    },
  ],

  experience: [
    {
      id: "flyrank",
      role: "Frontend Software Engineer",
      organization: "FlyRank AI",
      start: "2026-06",
      end: "present",
      kind: "engineering",
      summary:
        "Building AI-powered web features with React, Next.js, TypeScript and Tailwind CSS.",
      highlights: [
        "Integrating REST APIs and LLM services, including streaming responses and structured AI output rendering.",
        "Developing reusable component systems for the product interface.",
        "Collaborating with AI engineers to ship production-ready interfaces.",
        "Owning frontend performance, accessibility and responsive UX across feature releases.",
        "Contributing to agentic interface patterns: real-time AI task execution, tool calls and async state management.",
      ],
    },
    {
      id: "skillworld",
      role: "Business Development Associate (Sales)",
      organization: "Skillworld Academy Edtech Pvt. Ltd.",
      start: "2024-03",
      end: "2026-08",
      kind: "business",
      summary:
        "Customer-facing sales role at an edtech company, working against targets.",
      highlights: [
        "Worked directly with customers to understand what they needed.",
        "Carried sales targets and answered for the results.",
      ],
    },
  ],

  education: [
    {
      id: "btech-civil",
      degree: "B.Tech, Civil Engineering",
      year: "2020",
      institution: "Dr. APJ Abdul Kalam Technical University, Lucknow",
    },
  ],

  social: [
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://linkedin.com/in/lalman-dev/",
    },
    { id: "github", label: "GitHub", url: "https://github.com/lalman-dev" },
    { id: "email", label: "Email", url: "mailto:lalman.dev7@gmail.com" },
  ],

  resume: {
    file: "/lalman-resume.pdf",
    fileName: "lalman-resume.pdf",
  },

  commands: [
    {
      name: "help",
      description: "List every command.",
      examples: ["help"],
      category: "explore",
    },
    {
      name: "whoami",
      description: "A short intro to me.",
      examples: ["whoami"],
      category: "explore",
    },
    {
      name: "about",
      description: "My background and how I work.",
      examples: ["about"],
      category: "explore",
    },
    {
      name: "ls",
      description: "Show what is in this portfolio.",
      examples: ["ls"],
      category: "explore",
    },
    {
      name: "clear",
      description: "Clear the terminal.",
      examples: ["clear"],
      category: "explore",
    },
    {
      name: "exit",
      description: "Leave Developer Mode and return to the standard site.",
      examples: ["exit"],
      category: "explore",
    },
    {
      name: "projects",
      description: "See my projects. Filter by featured or by technology.",
      examples: ["projects", "projects --featured", "projects --stack Next.js"],
      category: "work",
    },
    {
      name: "open",
      description: "Open one project by its id.",
      examples: ["open capital-governance-forum", "open ryvo"],
      category: "work",
    },
    {
      name: "skills",
      description: "The technologies I work with, grouped.",
      examples: ["skills"],
      category: "work",
    },
    {
      name: "experience",
      description: "Where I have worked.",
      examples: ["experience"],
      category: "work",
    },
    {
      name: "education",
      description: "My degree.",
      examples: ["education"],
      category: "work",
    },
    {
      name: "contact",
      description: "How to reach me.",
      examples: ["contact"],
      category: "links",
    },
    {
      name: "cv",
      description: "Download my resume.",
      examples: ["cv"],
      category: "links",
    },
    {
      name: "github",
      description: "Open my GitHub.",
      examples: ["github"],
      category: "links",
    },
    {
      name: "linkedin",
      description: "Open my LinkedIn.",
      examples: ["linkedin"],
      category: "links",
    },
    {
      name: "neofetch",
      description: "A system-info style summary of this portfolio.",
      examples: ["neofetch"],
      category: "fun",
    },
    {
      name: "sudo hire lalman",
      description: "Worth a try.",
      examples: ["sudo hire lalman"],
      category: "fun",
    },
  ],
};

// ---------- helpers ----------

export const getProject = (id: string): Project | undefined =>
  portfolio.projects.find((p) => p.id === id);

export const getSkill = (id: string): Skill | undefined =>
  portfolio.skills.find((s) => s.id === id);

export const getProjectSkills = (project: Project): Skill[] =>
  project.skills.map(getSkill).filter((s): s is Skill => s !== undefined);

// Dev-only guard: a typo in a project's skill id fails loudly here
// instead of silently breaking `projects --stack`.
if (process.env.NODE_ENV !== "production") {
  const known = new Set(portfolio.skills.map((s) => s.id));
  for (const p of portfolio.projects) {
    for (const id of p.skills) {
      if (!known.has(id)) {
        throw new Error(`Project "${p.id}" references unknown skill "${id}"`);
      }
    }
  }
}
