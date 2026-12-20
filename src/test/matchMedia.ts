import { vi } from "vitest";

/** A complete MediaQueryList stand-in, so libraries that subscribe to it (Framer Motion) work in jsdom. */
export function mockMatchMedia(matches = true): typeof window.matchMedia {
  return vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  })) as unknown as typeof window.matchMedia;
}
