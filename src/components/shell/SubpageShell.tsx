import Link from "next/link";
import type { ReactNode } from "react";

interface SubpageShellProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function SubpageShell({ eyebrow, title, subtitle, children }: SubpageShellProps) {
  return (
    <main className="etheria-atmosphere min-h-screen w-full px-6 py-10 sm:px-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <header className="flex items-center justify-between border-b border-[#eef2ea]/10 pb-6">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-sm tracking-[0.36em] text-[#eef2ea] uppercase transition hover:text-[#d6b779]"
          >
            ETHERIA
          </Link>
          <Link
            href="/"
            className="text-xs tracking-[0.22em] text-[#9eb0a7] uppercase transition hover:text-[#eef2ea]"
          >
            Return to Title
          </Link>
        </header>

        <section className="mt-12">
          <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.34em] text-[#d6b779] uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-[0.14em] text-[#eef2ea]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 font-[family-name:var(--font-serif)] text-xl italic text-[#9eb0a7]">
              {subtitle}
            </p>
          ) : null}

          <div className="mt-10 space-y-6 text-sm leading-relaxed text-[#9eb0a7]">{children}</div>
        </section>
      </div>
    </main>
  );
}
