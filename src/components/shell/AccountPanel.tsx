"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { saveService } from "@/services/save/SaveService";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/services/supabase/client";

const emptySubscribe = () => () => {};

export function AccountPanel() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [, setLocalRevision] = useState(0);
  const localSave = isClient ? saveService.readLocalSave() : null;
  const [supabaseReady] = useState(() => isSupabaseConfigured());
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    void supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setBusy(true);
    setMessage(null);
    try {
      if (authMode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage(
          "Account created. Check your inbox if email confirmation is enabled, then sign in.",
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUserEmail(data.user.email ?? email);
        setMessage("Signed in. Cloud saves are now active.");
        if (localSave) {
          await saveService.flushSave({ ...localSave, mode: "cloud" });
          setMessage("Signed in and synchronized your local journey to Supabase cloud storage.");
        }
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setMessage("Signed out. Local guest saves remain available in this browser.");
  };

  const handleClearLocal = () => {
    saveService.clearLocalSave();
    setLocalRevision((n) => n + 1);
    setMessage("Local browser save cleared.");
  };

  return (
    <div className="space-y-8">
      {/* Local / Guest Save Status */}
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
            to begin recording discoveries locally.
          </p>
        )}
      </section>

      {/* Supabase Cloud Account */}
      <section className="space-y-4 border-t border-[#eef2ea]/10 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-sm tracking-[0.22em] text-[#eef2ea] uppercase">
            Supabase Cloud Saves
          </h2>
          <span className="text-[11px] tracking-[0.18em] text-[#d6b779] uppercase">
            {userEmail ? "Connected" : supabaseReady ? "Ready to Sign In" : "Guest Mode Only"}
          </span>
        </div>

        {!supabaseReady ? (
          <p className="text-xs leading-relaxed text-[#9eb0a7]">
            Cloud persistence is ready in code and protected by Row Level Security migrations in{" "}
            <code className="text-[#d6b779]">supabase/migrations/</code>. To enable cross-device
            cloud saves, set <code className="text-[#eef2ea]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-[#eef2ea]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
            <code className="text-[#eef2ea]">.env.local</code>.
          </p>
        ) : userEmail ? (
          <div className="space-y-4">
            <p className="text-xs text-[#b4c4bc]">
              Signed in as <span className="text-[#eef2ea]">{userEmail}</span>. Your discoveries,
              artifacts, and region progress synchronize automatically with Supabase PostgreSQL.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer border border-[#eef2ea]/20 px-4 py-2 text-xs tracking-[0.2em] text-[#b4c4bc] uppercase hover:border-[#d6b779] hover:text-[#eef2ea]"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="flex gap-3 text-xs uppercase">
              <button
                type="button"
                onClick={() => setAuthMode("signin")}
                className={`cursor-pointer border px-3 py-1.5 tracking-[0.18em] ${
                  authMode === "signin"
                    ? "border-[#d6b779] text-[#eef2ea]"
                    : "border-[#eef2ea]/15 text-[#8ea198]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className={`cursor-pointer border px-3 py-1.5 tracking-[0.18em] ${
                  authMode === "signup"
                    ? "border-[#d6b779] text-[#eef2ea]"
                    : "border-[#eef2ea]/15 text-[#8ea198]"
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="email"
                required
                placeholder="Traveler email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#eef2ea]/15 bg-[#08100e] px-3.5 py-2.5 text-sm text-[#eef2ea] focus:border-[#d6b779] focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#eef2ea]/15 bg-[#08100e] px-3.5 py-2.5 text-sm text-[#eef2ea] focus:border-[#d6b779] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer border border-[#d6b779]/65 bg-[#d6b779]/15 px-6 py-2.5 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] disabled:opacity-50"
            >
              {busy ? "Connecting..." : authMode === "signin" ? "Sign In & Sync" : "Create Account"}
            </button>
          </form>
        )}

        {message ? <p className="text-xs text-[#62f2c3]">{message}</p> : null}
      </section>
    </div>
  );
}
