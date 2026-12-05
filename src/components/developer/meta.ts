import type { Meta } from "@/lib/terminal/types";

// Injected at build time by next.config.ts, so these are real values, not claims.
export const BASE_META: Meta = {
  versions: {
    next: process.env.NEXT_PUBLIC_V_NEXT ?? "",
    react: process.env.NEXT_PUBLIC_V_REACT ?? "",
    typescript: process.env.NEXT_PUBLIC_V_TS ?? "",
    tailwindcss: process.env.NEXT_PUBLIC_V_TAILWIND ?? "",
  },
  build: process.env.NEXT_PUBLIC_BUILD,
};
