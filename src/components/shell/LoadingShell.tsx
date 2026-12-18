import type { ReactNode } from "react";

interface LoadingShellProps {
  statusMessage?: string;
  progress?: number;
  hint?: string;
  footer?: ReactNode;
}

export function LoadingShell({
  statusMessage = "Preparing the threshold...",
  progress,
  hint = "The Nexus awaits beyond the silence.",
  footer,
}: LoadingShellProps) {
  const clampedProgress =
    typeof progress === "number" ? Math.min(100, Math.max(0, Math.round(progress))) : undefined;

  return (
    <div
      role="status"
      aria-live="polite"
      className="etheria-atmosphere relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 text-center"
    >
      <div
        aria-hidden="true"
        className="etheria-mist-layer pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(75,148,122,0.16),transparent_55%)]"
      />

      <div className="relative z-10 flex max-w-md flex-col items-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="mb-8 h-12 w-12 text-[#d6b779]/80"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <polygon points="32,6 56,32 32,58 8,32" />
          <polygon points="32,16 46,32 32,48 18,32" className="opacity-60" />
          <circle cx="32" cy="32" r="3" fill="currentColor" />
        </svg>

        <p className="font-[family-name:var(--font-display)] text-2xl tracking-[0.42em] text-[#eef2ea] uppercase">
          ETHERIA
        </p>

        <div className="mt-8 h-px w-56 overflow-hidden bg-[#eef2ea]/15">
          {clampedProgress !== undefined ? (
            <div
              className="h-full bg-[#d6b779] transition-[width] duration-300 ease-out"
              style={{ width: `${clampedProgress}%` }}
            />
          ) : (
            <div className="etheria-loading-bar h-full w-full origin-center bg-gradient-to-r from-transparent via-[#d6b779] to-transparent" />
          )}
        </div>

        <p className="mt-5 text-sm tracking-[0.14em] text-[#9eb0a7] uppercase">{statusMessage}</p>
        <p className="mt-3 font-[family-name:var(--font-serif)] text-lg italic text-[#6d8178]">
          {hint}
        </p>

        {footer ? <div className="mt-10">{footer}</div> : null}
      </div>
    </div>
  );
}
