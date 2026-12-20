"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { saveService } from "@/services/save/SaveService";

const emptySubscribe = () => () => {};

export function AccountPanel() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [, setLocalRevision] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const localSave = isClient ? saveService.readLocalSave() : null;

  const handleClearLocal = () => {
    saveService.clearLocalSave();
    setLocalRevision((n) => n + 1);
    setMessage("Local browser save cleared.");
  };

  return (
    <div className="space-y-6">
      <section className="space-y-4 border border-[#d6b779]/25 bg-[#0c1814]/75 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-sm tracking-[0.22em] text-[#eef2ea] uppercase">
            Local Journey Record
          </h2>
          <span className="text-[11px] tracking-[0.18em] text-[#62f2c3] uppercase">
            {localSave ? "Save Detected" : "No Local Save"}
          </span>
        </div>

        {localSave ? (
          <div className="space-y-3 text-xs text-[#b4c4bc]">
            <p>
              Region:{" "}
              <span className="text-[#eef2ea]">
                {getRegionManifest(localSave.currentRegionId).name}
              </span>{" "}
              · Discoveries: <span className="text-[#eef2ea]">{localSave.discoveries.length}</span>{" "}
              · Artifacts: <span className="text-[#eef2ea]">{localSave.artifacts.length}</span>
            </p>
            <p className="text-[#7e948a]">
              Last saved: {new Date(localSave.updatedAt).toLocaleString()}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/play?mode=continue"
                className="border border-[#62f2c3]/65 bg-[#4b947a]/20 px-4 py-2 text-xs tracking-[0.2em] text-[#eef2ea] uppercase transition hover:border-[#62f2c3]"
              >
                Continue Journey
              </Link>
              <button
                type="button"
                onClick={handleClearLocal}
                className="cursor-pointer border border-[#eef2ea]/15 px-4 py-2 text-xs tracking-[0.2em] text-[#9eb0a7] uppercase transition hover:border-[#eef2ea]/40 hover:text-[#eef2ea]"
              >
                Reset Local Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#8ea198]">
            Start a{" "}
            <Link href="/play?mode=new" className="text-[#d6b779] underline">
              New Journey
            </Link>{" "}
            to begin recording discoveries in your browser.
          </p>
        )}

        {message ? <p className="text-xs text-[#62f2c3]">{message}</p> : null}
      </section>
    </div>
  );
}
