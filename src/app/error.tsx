"use client";

import Link from "next/link";
import { useEffect } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("[ETHERIA Route Error]", error);
  }, [error]);

  return (
    <main className="etheria-atmosphere flex min-h-screen w-full items-center justify-center px-6">
      <section className="max-w-lg border border-[#d6b779]/25 bg-[#0c1613]/85 px-8 py-10 text-center">
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.35em] text-[#d6b779] uppercase">
          Unexpected Error
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.12em] text-[#eef2ea]">
          Something Fell Silent
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#9eb0a7]">
          An unexpected application error occurred. You can retry loading this view or return to the
          title screen.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer border border-[#d6b779]/60 bg-[#d6b779]/10 px-6 py-2.5 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/20"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="border border-[#eef2ea]/15 px-6 py-2.5 text-xs tracking-[0.22em] text-[#9eb0a7] uppercase transition hover:border-[#eef2ea]/40 hover:text-[#eef2ea]"
          >
            Return to Title
          </Link>
        </div>
      </section>
    </main>
  );
}
