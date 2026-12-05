import { PROJECT_STATUS_LABEL } from "@/data/portfolio";
import { SKILL_LAYERS } from "@/data/labels";
import type { CommandCategory, Project, Skill } from "@/data/types";
import { formatPeriod } from "@/lib/format";
import { blank, line, normalize, pad, seg, suggest } from "./text";
import type {
  CommandResult,
  Context,
  Effect,
  FlagSpec,
  Line,
  ParsedArgs,
  Segment,
} from "./types";

export interface CommandSpec {
  /** The word typed at the prompt. Must match the first word of a command in portfolio.commands. */
  name: string;
  usage: string;
  flags?: FlagSpec;
  /** Pass every token through as a positional, with no option parsing (like `sudo rm -rf /`). */
  passthrough?: boolean;
  /** Tab-completion candidates for the positional argument at `position` (0-based). */
  positionals?: (ctx: Context, position: number) => string[];
  /** Tab-completion candidates for value flags. */
  flagValues?: Record<string, (ctx: Context) => string[]>;
  run: (args: ParsedArgs, ctx: Context) => CommandResult;
}

// ---------- result helpers ----------

const ok = (lines: Line[], effects: Effect[] = []): CommandResult => ({
  lines,
  effects,
  exitCode: 0,
});

const fail = (lines: Line[], exitCode = 1): CommandResult => ({
  lines,
  effects: [],
  exitCode,
});

const err = (command: string, message: string): Line =>
  line(seg(`${command}: `, "err"), message);

export const usageError = (spec: CommandSpec, message: string): CommandResult =>
  fail(
    [err(spec.name, message), line(seg("usage: ", "muted"), spec.usage)],
    2,
  );

const quoteArg = (value: string): string =>
  /\s/.test(value) ? `"${value}"` : value;

function didYouMean(options: string[], command: (option: string) => string): Line[] {
  if (options.length === 0) return [];
  const parts: Segment[] = [seg("did you mean: ", "muted")];
  options.forEach((option, i) => {
    if (i > 0) parts.push(seg(", ", "muted"));
    parts.push(seg(option, "accent", { run: command(option) }));
  });
  return [parts];
}

// ---------- lookups ----------

type ProjectLookup =
  | { kind: "found"; project: Project }
  | { kind: "ambiguous"; matches: Project[] }
  | { kind: "missing" };

function resolveProject(ctx: Context, query: string): ProjectLookup {
  const q = normalize(query);
  if (!q) return { kind: "missing" };
  const { projects } = ctx.portfolio;

  const exact = projects.find(
    (p) => normalize(p.id) === q || normalize(p.name) === q,
  );
  if (exact) return { kind: "found", project: exact };

  const matches = projects.filter(
    (p) => normalize(p.id).startsWith(q) || normalize(p.name).startsWith(q),
  );
  if (matches.length === 1) return { kind: "found", project: matches[0] };
  if (matches.length > 1) return { kind: "ambiguous", matches };
  return { kind: "missing" };
}

function resolveSkill(ctx: Context, query: string): Skill | undefined {
  const q = normalize(query);
  return ctx.portfolio.skills.find(
    (s) => normalize(s.id) === q || normalize(s.name) === q,
  );
}

function skillUsage(ctx: Context): Map<string, number> {
  const counts = new Map<string, number>();
  for (const project of ctx.portfolio.projects) {
    for (const id of project.skills) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

// ---------- help ----------

export const CATEGORY_ORDER: CommandCategory[] = ["explore", "work", "links", "fun"];
export const CATEGORY_LABEL: Record<CommandCategory, string> = {
  explore: "Explore",
  work: "Work",
  links: "Links",
  fun: "Fun",
};

function helpList(ctx: Context): CommandResult {
  const { commands } = ctx.portfolio;
  const width = Math.max(...commands.map((c) => c.name.length)) + 2;

  const lines: Line[] = [
    line(
      seg("portfolio-sh", "accent"),
      seg("  a read-only portfolio shell. Nothing you type is executed.", "muted"),
    ),
  ];

  for (const category of CATEGORY_ORDER) {
    const group = commands.filter((c) => c.category === category);
    if (group.length === 0) continue;
    lines.push(blank(), line(seg(CATEGORY_LABEL[category].toUpperCase(), "muted")));
    for (const c of group) {
      lines.push(
        line(
          "  ",
          seg(c.name, "accent", { run: c.examples[0] ?? c.name }),
          " ".repeat(width - c.name.length),
          c.description,
        ),
      );
    }
  }

  lines.push(
    blank(),
    line(
      seg("Tab", "key"),
      seg(" completes, ", "muted"),
      seg("↑ ↓", "key"),
      seg(" browse history, ", "muted"),
      seg("Ctrl+L", "key"),
      seg(" clears. Add ", "muted"),
      seg("--help", "key"),
      seg(" to any command for usage.", "muted"),
    ),
  );
  return ok(lines);
}

export function helpFor(name: string, ctx: Context): CommandResult {
  const q = name.toLowerCase();
  const def = ctx.portfolio.commands.find(
    (c) => c.name === q || c.name.split(" ")[0] === q,
  );
  const spec = REGISTRY.get(q);

  if (!def || !spec) {
    return fail([
      err("help", `no help for '${name}'`),
      ...didYouMean(suggest(q, [...REGISTRY.keys()]), (o) => `help ${o}`),
    ]);
  }

  return ok([
    line(seg(def.name, "accent"), seg("  " + def.description, "muted")),
    blank(),
    line(seg("usage: ", "muted"), spec.usage),
    blank(),
    line(seg("examples", "muted")),
    ...def.examples.map((example) =>
      line("  ", seg(example, "accent", { run: example })),
    ),
  ]);
}

// ---------- commands ----------

const help: CommandSpec = {
  name: "help",
  usage: "help [command]",
  positionals: (ctx, position) =>
    position === 0 ? [...REGISTRY.keys()] : [],
  run: (args, ctx) =>
    args.positional[0] ? helpFor(args.positional[0], ctx) : helpList(ctx),
};

const whoami: CommandSpec = {
  name: "whoami",
  usage: "whoami",
  run: (_args, ctx) => {
    const { profile } = ctx.portfolio;
    return ok([
      line(seg(profile.name, "accent")),
      line(profile.title),
      line(seg(profile.location, "muted")),
      blank(),
      line(profile.headline),
    ]);
  },
};

const about: CommandSpec = {
  name: "about",
  usage: "about",
  run: (_args, ctx) => {
    const { profile, about: story } = ctx.portfolio;
    const lines: Line[] = [line(profile.summary)];
    for (const paragraph of story.story) lines.push(blank(), line(paragraph));
    if (story.approach.length > 0) {
      lines.push(blank(), line(seg("how I work", "muted")));
      for (const item of story.approach) lines.push(line(seg("  - ", "muted"), item));
    }
    return ok(lines);
  },
};

const FILES: { name: string; command: string }[] = [
  { name: "about.md", command: "about" },
  { name: "contact.md", command: "contact" },
  { name: "education.md", command: "education" },
  { name: "experience.md", command: "experience" },
  { name: "skills.md", command: "skills" },
  { name: "resume.pdf", command: "cv" },
];

const ls: CommandSpec = {
  name: "ls",
  usage: "ls [projects]",
  positionals: (_ctx, position) => (position === 0 ? ["projects"] : []),
  run: (args, ctx) => {
    const target = args.positional[0]?.replace(/\/+$/, "");

    if (target === undefined) {
      const parts: Segment[] = [
        seg("projects/", "accent", { run: "ls projects" }),
      ];
      for (const f of FILES) {
        parts.push(seg("  "), seg(f.name, undefined, { run: f.command }));
      }
      return ok([parts]);
    }

    if (target === "projects") {
      const parts: Segment[] = [];
      ctx.portfolio.projects.forEach((p, i) => {
        if (i > 0) parts.push(seg("  "));
        parts.push(seg(p.id, "accent", { run: `open ${p.id}` }));
      });
      return ok([parts]);
    }

    return fail(
      [err("ls", `cannot access '${args.positional[0]}': No such file or directory`)],
      2,
    );
  },
};

const clear: CommandSpec = {
  name: "clear",
  usage: "clear",
  run: () => ok([], [{ type: "clear" }]),
};

const exit: CommandSpec = {
  name: "exit",
  usage: "exit",
  run: () => ok([line(seg("logout", "muted"))], [{ type: "switch-mode", mode: "standard" }]),
};

const projects: CommandSpec = {
  name: "projects",
  usage: "projects [--featured] [--stack <technology>]",
  flags: { featured: "bool", stack: "value" },
  flagValues: { stack: (ctx) => ctx.portfolio.skills.map((s) => s.id) },
  run: (args, ctx) => {
    let list = ctx.portfolio.projects;
    const notes: string[] = [];

    if (args.flags.featured) {
      list = list.filter((p) => p.featured);
      notes.push("featured");
    }

    const stack = args.flags.stack;
    if (typeof stack === "string") {
      const skill = resolveSkill(ctx, stack);
      if (!skill) {
        return fail([
          err("projects", `unknown technology '${stack}'`),
          ...didYouMean(
            suggest(stack, ctx.portfolio.skills.map((s) => s.name)),
            (name) => `projects --stack ${quoteArg(name)}`,
          ),
        ]);
      }
      list = list.filter((p) => p.skills.includes(skill.id));
      notes.push(`using ${skill.name}`);
    }

    if (list.length === 0) {
      return ok([line(seg("no projects match.", "muted"))]);
    }

    const idWidth = Math.max(...list.map((p) => p.id.length), 2) + 2;
    const nameWidth = Math.max(...list.map((p) => p.name.length), 4) + 2;
    const lines: Line[] = [
      line(seg(pad("ID", idWidth) + pad("NAME", nameWidth) + "STATUS", "muted")),
    ];

    for (const p of list) {
      lines.push(
        line(
          seg(p.id, "accent", { run: `open ${p.id}` }),
          " ".repeat(idWidth - p.id.length),
          p.name,
          " ".repeat(nameWidth - p.name.length),
          seg(PROJECT_STATUS_LABEL[p.status], "muted"),
        ),
      );
    }

    const note = notes.length > 0 ? ` (${notes.join(", ")})` : "";
    lines.push(
      blank(),
      line(
        seg(`${list.length} ${plural(list.length, "project", "projects")}${note}. `, "muted"),
        seg("open <id>", "key"),
        seg(" for details.", "muted"),
      ),
    );
    return ok(lines);
  },
};

const open: CommandSpec = {
  name: "open",
  usage: "open <project-id>",
  positionals: (ctx, position) =>
    position === 0 ? ctx.portfolio.projects.map((p) => p.id) : [],
  run: (args, ctx) => {
    const query = args.positional[0];
    if (!query) return usageError(open, "missing project id");

    const found = resolveProject(ctx, query);

    if (found.kind === "ambiguous") {
      return fail([
        err("open", `'${query}' matches ${found.matches.length} projects`),
        ...found.matches.map((p) =>
          line("  ", seg(p.id, "accent", { run: `open ${p.id}` })),
        ),
      ]);
    }

    if (found.kind === "missing") {
      return fail([
        err("open", `no project '${query}'`),
        ...didYouMean(
          suggest(query, ctx.portfolio.projects.map((p) => p.id)),
          (id) => `open ${id}`,
        ),
        line(seg("run ", "muted"), seg("projects", "accent", { run: "projects" }), seg(" to list them.", "muted")),
      ]);
    }

    const p = found.project;
    const lines: Line[] = [
      line(seg(p.name, "accent"), seg(`  ${PROJECT_STATUS_LABEL[p.status]}`, "muted")),
      line(p.summary),
    ];
    if (p.role) lines.push(blank(), line(seg("role   ", "muted"), p.role));
    if (p.liveUrl) lines.push(line(seg("live   ", "muted"), seg(p.liveUrl, "accent", { href: p.liveUrl })));
    if (p.githubUrl) lines.push(line(seg("source ", "muted"), seg(p.githubUrl, "accent", { href: p.githubUrl })));
    return ok(lines, [{ type: "open-project", id: p.id }]);
  },
};

const skills: CommandSpec = {
  name: "skills",
  usage: "skills",
  run: (_args, ctx) => {
    const usage = skillUsage(ctx);
    const lines: Line[] = [];

    for (const layer of SKILL_LAYERS) {
      const items = ctx.portfolio.skills.filter((s) => s.group === layer.group);
      if (items.length === 0) continue;

      const parts: Segment[] = [seg(pad(layer.label, 11), "muted")];
      items.forEach((s, i) => {
        if (i > 0) parts.push(seg("  "));
        const used = usage.get(s.id) ?? 0;
        parts.push(
          used > 0
            ? seg(s.name, "key", { run: `projects --stack ${s.id}` })
            : seg(s.name),
        );
        if (used > 0) parts.push(seg(` (${used})`, "muted"));
      });
      lines.push(parts);
    }

    lines.push(
      blank(),
      line(seg("The number is how many projects use it. Click a technology to filter.", "muted")),
    );
    return ok(lines);
  },
};

const experience: CommandSpec = {
  name: "experience",
  usage: "experience",
  run: (_args, ctx) => {
    const sorted = [...ctx.portfolio.experience].sort((a, b) =>
      b.start.localeCompare(a.start),
    );
    const lines: Line[] = [];

    sorted.forEach((x, i) => {
      if (i > 0) lines.push(blank());
      lines.push(
        line(seg(x.role, "accent"), `, ${x.organization}`),
        line(
          seg(formatPeriod(x.start, x.end), "muted"),
          seg(`  ${x.kind}`, "muted"),
        ),
      );
      for (const h of x.highlights) lines.push(line(seg("  - ", "muted"), h));
    });
    return ok(lines);
  },
};

const education: CommandSpec = {
  name: "education",
  usage: "education",
  run: (_args, ctx) => {
    const lines: Line[] = [];
    ctx.portfolio.education.forEach((e, i) => {
      if (i > 0) lines.push(blank());
      lines.push(line(seg(e.degree, "accent")));
      const detail = [e.institution, e.year].filter(Boolean).join(", ");
      if (detail) lines.push(line(seg(detail, "muted")));
    });
    return ok(lines);
  },
};

const contact: CommandSpec = {
  name: "contact",
  usage: "contact",
  run: (_args, ctx) => {
    const { profile, social } = ctx.portfolio;
    const row = (label: string, value: Segment): Line =>
      line(seg(pad(label, 11), "muted"), value);

    const lines: Line[] = [
      row("email", seg(profile.email, "accent", { href: `mailto:${profile.email}` })),
    ];
    for (const s of social.filter((x) => x.id === "linkedin" || x.id === "github")) {
      lines.push(row(s.label.toLowerCase(), seg(s.url.replace(/^https?:\/\//, ""), "accent", { href: s.url })));
    }
    lines.push(row("location", seg(profile.location)));
    if (profile.availability) lines.push(row("status", seg(profile.availability, "ok")));
    lines.push(
      blank(),
      line(seg("run ", "muted"), seg("cv", "accent", { run: "cv" }), seg(" for the résumé.", "muted")),
    );
    return ok(lines);
  },
};

const cv: CommandSpec = {
  name: "cv",
  usage: "cv",
  run: (_args, ctx) => {
    const { file, fileName } = ctx.portfolio.resume;
    return ok(
      [line(seg("downloading ", "muted"), seg(fileName, "accent", { href: file }))],
      [{ type: "download", file, fileName }],
    );
  },
};

function linkCommand(id: "github" | "linkedin"): CommandSpec {
  const spec: CommandSpec = {
    name: id,
    usage: id,
    run: (_args, ctx) => {
      const link = ctx.portfolio.social.find((s) => s.id === id);
      if (!link) return fail([err(id, "no link configured")]);
      return ok(
        [line(seg("opening ", "muted"), seg(link.url, "accent", { href: link.url }))],
        [{ type: "open-url", url: link.url }],
      );
    },
  };
  return spec;
}

function formatUptime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

const VERSION_LABELS: [key: string, label: string][] = [
  ["next", "Next.js"],
  ["react", "React"],
  ["typescript", "TypeScript"],
  ["tailwindcss", "Tailwind CSS"],
];

const neofetch: CommandSpec = {
  name: "neofetch",
  usage: "neofetch",
  run: (_args, ctx) => {
    const { profile, projects: list, skills: all } = ctx.portfolio;
    const { versions, build, uptimeMs } = ctx.meta;
    const heading = `${profile.name.toLowerCase()}@portfolio`;
    const row = (label: string, value: string): Line =>
      line(seg(pad(label, 10), "accent"), value);

    const lines: Line[] = [
      line(seg(heading, "accent")),
      line(seg("-".repeat(heading.length), "muted")),
      row("Role", profile.title),
      row("Location", profile.location),
    ];

    const stack = VERSION_LABELS.flatMap(([key, label]) =>
      versions?.[key] ? [`${label} ${versions[key]}`] : [],
    );
    if (stack.length > 0) lines.push(row("Stack", stack.join("  ·  ")));

    lines.push(
      row("Shell", "portfolio-sh (simulated, read-only)"),
      row("Projects", String(list.length)),
      row("Skills", String(all.length)),
    );
    if (build) lines.push(row("Build", build));
    if (uptimeMs !== undefined) lines.push(row("Uptime", formatUptime(uptimeMs)));
    return ok(lines);
  },
};

const sudo: CommandSpec = {
  name: "sudo",
  usage: "sudo <command>",
  passthrough: true,
  positionals: (_ctx, position) =>
    position === 0 ? ["hire"] : position === 1 ? ["lalman"] : [],
  run: (args, ctx) => {
    if (args.positional.length === 0) return usageError(sudo, "a command is required");

    const request = args.positional.map((p) => p.toLowerCase()).join(" ");
    const { profile } = ctx.portfolio;

    if (request !== `hire ${profile.name.toLowerCase()}`) {
      return fail([
        line(`${profile.name.toLowerCase()} is not in the sudoers file. This incident will not be reported.`),
      ]);
    }

    const lines: Line[] = [
      line(seg("[sudo] password for recruiter: ********", "muted")),
      line(seg("permission granted.", "ok")),
    ];
    if (profile.availability) {
      lines.push(line(seg("status: ", "muted"), profile.availability));
    }
    lines.push(line(seg("drafting an email to ", "muted"), seg(profile.email, "accent")));

    const url = `mailto:${profile.email}?subject=${encodeURIComponent("Let's talk")}`;
    return ok(lines, [{ type: "open-url", url }]);
  },
};

// ---------- registry ----------

const SPECS: CommandSpec[] = [
  help,
  whoami,
  about,
  ls,
  clear,
  exit,
  projects,
  open,
  skills,
  experience,
  education,
  contact,
  cv,
  linkCommand("github"),
  linkCommand("linkedin"),
  neofetch,
  sudo,
];

export const REGISTRY: ReadonlyMap<string, CommandSpec> = new Map(
  SPECS.map((spec) => [spec.name, spec]),
);

// ---------- unknown input ----------

const REAL_COMMANDS = new Set([
  "cd", "cat", "pwd", "rm", "mv", "cp", "touch", "mkdir", "vim", "vi", "nano",
  "git", "npm", "node", "curl", "wget", "ssh", "man", "grep", "find", "top",
]);

export function unknownCommand(name: string): CommandResult {
  if (REAL_COMMANDS.has(name)) {
    return fail(
      [
        line(
          seg(`portfolio-sh: ${name}: `, "err"),
          "this shell is read-only and does not run real commands.",
        ),
        line(seg("try ", "muted"), seg("help", "accent", { run: "help" })),
      ],
      126,
    );
  }

  const near = suggest(name, [...REGISTRY.keys()]);
  const options = near.length > 0 ? near : ["help", "projects", "skills"];

  return fail(
    [
      line(seg("portfolio-sh: ", "err"), `command not found: ${name}`),
      ...didYouMean(options, (o) => o),
    ],
    127,
  );
}
