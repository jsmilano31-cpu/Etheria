import type { Metadata } from "next";
import { SubpageShell } from "@/components/shell/SubpageShell";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy notice for ETHERIA.",
};

export default function PrivacyPage() {
  return (
    <SubpageShell eyebrow="Notice" title="Privacy" subtitle="Minimal data collection by design.">
      <p>
        In Guest Mode, ETHERIA stores save progress and display/audio preferences exclusively in
        your browser&apos;s local storage and transmits no gameplay telemetry to external servers.
      </p>
      <p>
        When optional Supabase cloud saves are enabled and you sign in, only your traveler profile,
        save slot state, discoveries, artifacts, and region progress are persisted in PostgreSQL
        with strict Row Level Security scoped to your authenticated account.
      </p>
    </SubpageShell>
  );
}
