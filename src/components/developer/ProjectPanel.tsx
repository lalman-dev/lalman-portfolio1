import {
  PROJECT_STATUS_LABEL,
  getProject,
  getProjectSkills,
} from "@/data/portfolio";

const list = (items: string[]) => (
  <ul className="mt-2 space-y-2">
    {items.map((item) => (
      <li key={item} className="flex gap-2">
        <span aria-hidden="true" className="text-dev-accent">
          -
        </span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

function Block({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <h3 className="text-[0.68rem] uppercase tracking-[0.22em] text-dev-dim">
        {label}
      </h3>
      <div className="mt-2 text-xs leading-relaxed text-dev-fg/90">
        {children}
      </div>
    </div>
  );
}

export function ProjectPanel({
  projectId,
  onClose,
  onRun,
}: {
  projectId: string;
  onClose: () => void;
  onRun: (command: string) => void;
}) {
  const project = getProject(projectId);
  if (!project) return null;

  const skills = getProjectSkills(project);
  const { details, lighthouse: lh } = project;
  const scores: [string, string | number][] = lh
    ? [
        ["perf", lh.performance],
        ["a11y", lh.accessibility],
        ["best practices", lh.bestPractices],
        ["seo", lh.seo],
        ...(lh.agenticBrowsing
          ? [["agentic", lh.agenticBrowsing] as [string, string | number]]
          : []),
      ]
    : [];

  return (
    <article aria-labelledby="project-title" className="px-5 py-5">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[0.68rem] uppercase tracking-[0.22em] text-dev-dim">
          {PROJECT_STATUS_LABEL[project.status]} / {project.category}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-dev-dim transition-colors hover:text-dev-accent max-lg:-mr-2 max-lg:min-h-11 max-lg:px-2"
        >
          close
        </button>
      </div>

      <h2 id="project-title" className="mt-3 text-lg text-dev-bright">
        {project.name}
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-dev-fg/90">
        {project.summary}
      </p>

      {project.role && <Block label="Role">{project.role}</Block>}
      <Block label="Problem">{details.problem}</Block>
      <Block label="Approach">{details.approach}</Block>
      {details.decisions.length > 0 && (
        <Block label="Decisions">{list(details.decisions)}</Block>
      )}
      {details.challenges && details.challenges.length > 0 && (
        <Block label="Along the way">{list(details.challenges)}</Block>
      )}

      {skills.length > 0 && (
        <Block label="Built with">
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onRun(`projects --stack ${s.id}`)}
                className="rounded border border-dev-line px-2 py-0.5 text-[0.7rem] transition-colors hover:border-dev-accent hover:text-dev-accent"
              >
                {s.name}
              </button>
            ))}
          </div>
        </Block>
      )}

      {lh && (
        <Block label="Lighthouse">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-2">
            {scores.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-[0.68rem] text-dev-dim">{label}</dt>
                <dd className="text-lg text-dev-bright">{value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}

      {(project.liveUrl || project.githubUrl) && (
        <div className="mt-6 flex flex-wrap gap-3 text-xs">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-dev-accent px-3 py-1.5 max-lg:py-2.5 text-dev-accent transition-colors hover:bg-dev-accent hover:text-dev-bg"
            >
              live site ↗
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-dev-line px-3 py-1.5 max-lg:py-2.5 transition-colors hover:border-dev-accent hover:text-dev-accent"
            >
              source ↗
            </a>
          )}
        </div>
      )}
    </article>
  );
}
