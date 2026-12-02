import { Suspense } from "react";
import { ModeShell } from "@/components/shared/ModeShell";
import { ModeTransition } from "@/components/shared/ModeTransition";
import { StandardExperience } from "@/components/standard/StandardExperience";

export default function Home() {
  return (
    <ModeTransition>
      {/* Fallback is Standard so it ships in the static HTML (SEO, no blank flash) */}
      <Suspense fallback={<StandardExperience />}>
        <ModeShell standard={<StandardExperience />} />
      </Suspense>
    </ModeTransition>
  );
}
