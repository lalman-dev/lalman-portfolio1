"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { parseMode } from "@/lib/mode";

const DeveloperExperience = dynamic(
  () =>
    import("@/components/developer/DeveloperExperience").then(
      (m) => m.DeveloperExperience,
    ),
  { loading: () => <div className="min-h-dvh bg-dev-bg" /> },
);

export function ModeShell({ standard }: { standard: ReactNode }) {
  const mode = parseMode(useSearchParams().get("mode"));
  return mode === "developer" ? <DeveloperExperience /> : <>{standard}</>;
}
