"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GameErrorBoundary } from "./GameErrorBoundary";
import { LoadingShell } from "./LoadingShell";

function RuntimeBoundaryFallback() {
  const [showSlowNotice, setShowSlowNotice] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowSlowNotice(true);
    }, 10_000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <LoadingShell
      statusMessage="Awakening runtime shell..."
      hint="Loading client-only rendering boundary."
      footer={
        showSlowNotice ? (
          <div className="space-y-3 border border-[#d6b779]/25 bg-[#0a1512]/80 px-5 py-4 text-xs text-[#9eb0a7]">
            <p>
              Still loading the 3D bundle. If you opened this page via a LAN IP while running{" "}
              <code className="text-[#eef2ea]">npm run dev</code>, restart the dev server or open{" "}
              <code className="text-[#d6b779]">localhost</code> directly.
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="cursor-pointer border border-[#d6b779]/60 px-4 py-1.5 tracking-[0.2em] text-[#eef2ea] uppercase hover:border-[#d6b779]"
              >
                Reload
              </button>
              <Link
                href="/"
                className="border border-[#eef2ea]/15 px-4 py-1.5 tracking-[0.2em] text-[#9eb0a7] uppercase hover:text-[#eef2ea]"
              >
                Title
              </Link>
            </div>
          </div>
        ) : undefined
      }
    />
  );
}

const PlayShell = dynamic(() => import("./PlayShell"), {
  ssr: false,
  loading: () => <RuntimeBoundaryFallback />,
});

export function PlayViewportHost() {
  return (
    <GameErrorBoundary>
      <PlayShell />
    </GameErrorBoundary>
  );
}
