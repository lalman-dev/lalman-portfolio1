import { portfolio } from "@/data/portfolio";
import { ModeLink } from "@/components/shared/ModeTransition";

export function StandardExperience() {
  const { profile, projects } = portfolio;
  const featured = projects.filter((p) => p.featured);

  return (
    <main className="min-h-dvh bg-obsidian px-6 py-16 text-ivory sm:px-12">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold">
        Standard mode / placeholder
      </p>
      <h1 className="mt-10 text-6xl font-semibold tracking-tight sm:text-8xl">
        {profile.name}
      </h1>
      <p className="mt-4 text-lg text-ivory/70">{profile.title}</p>
      <p className="mt-2 max-w-xl text-ivory/50">{profile.headline}</p>

      <ul className="mt-12 space-y-1 text-ivory/60">
        {featured.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>

      <ModeLink
        to="developer"
        className="mt-16 inline-block border-b border-gold/60 pb-1 text-sm text-gold transition-colors hover:border-gold"
      >
        Curious how this was built? Explore Developer Mode →
      </ModeLink>
    </main>
  );
}
