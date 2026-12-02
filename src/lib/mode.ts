export type Mode = "standard" | "developer";

export const DEFAULT_MODE: Mode = "standard";

export function parseMode(value: string | null | undefined): Mode {
  return value === "developer" ? "developer" : DEFAULT_MODE;
}

export function modeHref(mode: Mode): string {
  return mode === "developer" ? "/?mode=developer" : "/";
}
