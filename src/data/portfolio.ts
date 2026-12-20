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
      id: "ryvo",
      name: "Ryvo",
      summary:
        "A vehicle booking platform available on web and Android. Browse 28 vehicles across 7 categories, authenticate, and manage bookings with date ranges and pickup locations.",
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
      image: "/images/projects/ryvo.webp",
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
          "Booking demos often fake authentication and skip persistence. I wanted real accounts, a real database and a complete booking lifecycle.",
        approach:
          "Built with Next.js App Router and MongoDB, supporting Google OAuth and email/password authentication, vehicle browsing and booking management.",
        decisions: [
          "Auth.js v5 with JWT sessions and bcrypt-hashed credentials.",
          "Booking APIs verify ownership on the server.",
          "Server components fetch vehicle data and pass it to the client booking form.",
          "Dark and light themes use CSS custom properties.",
          "Web and Android experiences are available under the same product identity.",
        ],
      },
    },
    {
      id: "hacker-news-portal",
      name: "Hacker News Reader",
      summary:
        "A performance-focused Hacker News reader available on web and Android, with server-rendered content, interactive search and a responsive reading experience.",
      category: "Frontend",
      status: "personal",
      featured: true,
      role: "Design and development",
      skills: [
        "nextjs",
        "react",
        "typescript",
        "tailwind",
        "framer-motion",
        "rest-api",
      ],
      image: "/images/projects/hacker-news-portal.webp",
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
          "Build a fast news-reading experience that balances first-load performance, search interaction and resilience when a third-party API is unreliable.",
        approach:
          "Used server rendering for initial content and client-side state for search, pagination and filtering, with loading and error states.",
        decisions: [
          "SSR for content and CSR for interactive search, selected according to page requirements.",
          "Recursive comment threads support deeply nested discussions.",
          "ARIA announcements support accessible comment navigation.",
          "Web and Android versions extend the reading experience across platforms.",
        ],
      },
    },
    {
      id: "jk-finance-crm",
      name: "JK Finance CRM",
      summary:
        "A lending and loan-management CRM designed to help a finance business owner manage customer lending records, EMI schedules, repayments, overdue amounts and fines.",
      category: "Full-Stack",
      status: "wip",
      featured: true,
      role: "Full-Stack Developer — Design and Development",
      skills: ["nextjs", "react", "typescript", "supabase"],
      details: {
        problem:
          "Managing customer lending records, loan details, repayment schedules, EMIs and overdue fines can become difficult without a centralized system.",
        approach:
          "Building a centralized finance CRM with Next.js, React, TypeScript and Supabase, including owner authentication and lending-management workflows.",
        decisions: [
          "Supabase Auth handles finance-owner authentication.",
          "Supabase provides the backend data platform.",
          "The application is being developed around lending and repayment management workflows.",
        ],
      },
    },
    {
      id: "capital-governance-forum",
      name: "Capital Governance Forum",
      summary:
        "An event website and registration platform for a Capital Governance Forum roundtable in the UAE, with an AI-generated decision brief.",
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
          "Implemented registration with an admin review workflow, an email outbox and a Gemini-based decision brief page.",
        decisions: [
          "Supabase Auth with an admin allowlist protects the review workflow.",
          "PostgreSQL with Drizzle manages registrations.",
          "Vitest supports unit testing.",
          "Playwright with axe supports end-to-end and accessibility checks.",
        ],
      },
    },
    {
      id: "football-engine",
      name: "Football Engine",
      summary:
        "A TypeScript-based football simulation project focused on modelling game actions and simulation logic.",
      category: "Interactive Systems",
      status: "personal",
      featured: false,
      role: "Design and development",
      skills: ["typescript", "javascript", "vite"],
      details: {
        problem:
          "Representing football match activity in software requires a structured way to model actions and simulation state.",
        approach:
          "Developing a TypeScript-based simulation engine for football-related game logic.",
        decisions: [
          "TypeScript provides structured types for simulation data and logic.",
        ],
      },
    },
    {
      id: "agent-visualizer",
      name: "AI Agent Workflow Visualizer",
      summary:
        "An interactive visualization of multi-agent AI workflows, showing parallel tasks, tool calls, retries and streaming output as execution state.",
      category: "Interactive Systems",
      status: "personal",
      featured: false,
      role: "Design and development",
      skills: ["react", "typescript", "tailwind", "vite"],
      image: "/images/projects/agent-visualizer.webp",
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
          "Multi-agent workflows are difficult to follow when parallel tasks, retries and streamed output make execution state unclear.",
        approach:
          "A reducer-based state machine simulates agent runs, while an event-sourced replay engine and DAG visualization make execution understandable. The agent itself is simulated.",
        decisions: [
          "A pure reducer models parallel task groups, retries and cancellations as event transitions.",
          "State is derived by replaying an append-only event log through the same reducer.",
          "DAG visualization represents task relationships and execution flow.",
        ],
      },
    },
    {
      id: "ai-resume-studio",
      name: "AI Resume Studio",
      summary:
        "An AI-powered resume builder that uses LLM API integration to generate and enhance professional experience descriptions and skills based on a user's career information.",
      category: "Full-Stack AI",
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
      image: "/images/projects/ai-resume-studio.webp",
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
          "Writing effective resume content is difficult when users struggle to describe their experience, communicate their skills and tailor their profiles professionally.",
        approach:
          "Built a multi-step resume creation experience with authentication, structured editing and OpenAI-powered content generation and enhancement.",
        decisions: [
          "LLM API integration helps generate and improve professional work-experience descriptions.",
          "AI-assisted skills enhancement helps users present their capabilities more effectively.",
          "Streaming AI responses provide content directly to the editor.",
          "Redux Toolkit keeps multi-step form state predictable.",
          "JWT authentication protects user routes.",
          "A global Axios interceptor fixed inconsistent JWT handling across 12 API routes.",
        ],
        challenges: [
          "A v2 pass fixed 15+ client-side and 8 server-side issues across seven staged sessions.",
        ],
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
