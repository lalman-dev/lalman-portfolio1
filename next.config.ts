import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/** The version that is actually installed, not the range in package.json. */
function installed(name: string): string {
  try {
    const raw = readFileSync(
      join(process.cwd(), "node_modules", name, "package.json"),
      "utf8",
    );
    return (JSON.parse(raw) as { version?: string }).version ?? "";
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  // Tailwind v4 runs through this Turbopack loader. Without it no utility classes are generated.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  env: {
    NEXT_PUBLIC_V_NEXT: installed("next"),
    NEXT_PUBLIC_V_REACT: installed("react"),
    NEXT_PUBLIC_V_TS: installed("typescript"),
    NEXT_PUBLIC_V_TAILWIND: installed("tailwindcss"),
    NEXT_PUBLIC_BUILD: (process.env.VERCEL_GIT_COMMIT_SHA ?? "local").slice(
      0,
      7,
    ),
  },
};

export default nextConfig;
