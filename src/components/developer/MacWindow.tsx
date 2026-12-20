import type { CSSProperties, ReactNode } from "react";

const LIGHT = "relative h-3 w-3 shrink-0 rounded-full border border-black/25";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 8"
      className="h-2 w-2 opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {children}
    </svg>
  );
}

export interface MacWindowProps {
  /** Accessible name of the window. */
  label: string;
  /** Visible title, centred in the title bar. */
  title: string;
  /** Key window: coloured lights. Otherwise the lights are grey, like an unfocused window. */
  active?: boolean;
  /** Red light. Omit for a static light. */
  onClose?: () => void;
  /** Green light. Desktop only; omit for a static light. */
  onZoom?: () => void;
  zoomed?: boolean;
  /** Right side of the title bar (mobile Guide button). */
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

export function MacWindow({
  label,
  title,
  active = true,
  onClose,
  onZoom,
  zoomed = false,
  action,
  className = "",
  bodyClassName = "",
  children,
}: MacWindowProps) {
  const paint = (token: string): CSSProperties => ({
    background: active ? `var(${token})` : "var(--tl-off)",
  });

  return (
    <section
      aria-label={label}
      className={`min-h-0 flex-col overflow-hidden border border-dev-line max-lg:border-0 bg-dev-bg lg:rounded-[10px] lg:shadow-[0_22px_70px_rgba(0,0,0,0.6)] ${className}`}
    >
      <div
        className={`relative flex h-11 shrink-0 items-center border-b border-black/60 px-3 lg:h-7 ${
          active ? "bg-dev-titlebar" : "bg-dev-titlebar-off"
        }`}
      >
        <div className="relative z-10 flex items-center gap-2">
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close window and return to Standard mode"
              title="Close"
              style={paint("--tl-close")}
              className={`${LIGHT} group flex items-center justify-center before:absolute before:-inset-2.5 before:content-[''] lg:before:hidden`}
            >
              <Glyph>
                <path
                  d="M1.5 1.5l5 5M6.5 1.5l-5 5"
                  stroke="rgba(0,0,0,0.6)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </Glyph>
            </button>
          ) : (
            <span
              aria-hidden="true"
              className={LIGHT}
              style={paint("--tl-close")}
            />
          )}

          <span
            aria-hidden="true"
            className={LIGHT}
            style={paint("--tl-min")}
          />

          {onZoom ? (
            <>
              <span
                aria-hidden="true"
                className={`${LIGHT} lg:hidden`}
                style={paint("--tl-zoom")}
              />
              <button
                type="button"
                onClick={onZoom}
                aria-pressed={zoomed}
                aria-label={
                  zoomed ? "Show the command guide" : "Zoom the terminal"
                }
                title={zoomed ? "Show guide" : "Zoom"}
                style={paint("--tl-zoom")}
                className={`${LIGHT} group hidden items-center justify-center lg:flex`}
              >
                <Glyph>
                  <path d="M1 1h4L1 5zM7 7H3l4-4z" fill="rgba(0,0,0,0.6)" />
                </Glyph>
              </button>
            </>
          ) : (
            <span
              aria-hidden="true"
              className={LIGHT}
              style={paint("--tl-zoom")}
            />
          )}
        </div>

        <p
          className={`pointer-events-none absolute inset-x-20 truncate lg:inset-x-24 text-center font-ui text-[12px] ${
            active ? "text-dev-fg/75" : "text-dev-dim"
          }`}
        >
          {title}
        </p>

        {action && (
          <div className="relative z-10 ml-auto flex items-center">
            {action}
          </div>
        )}
      </div>

      <div className={`flex min-h-0 flex-1 flex-col ${bodyClassName}`}>
        {children}
      </div>
    </section>
  );
}
