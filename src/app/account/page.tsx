import type { Metadata } from "next";
import { AccountPanel } from "@/components/shell/AccountPanel";
import { SubpageShell } from "@/components/shell/SubpageShell";

export const metadata: Metadata = {
  title: "Account & Saves",
  description: "Manage local guest progress and optional Supabase cloud saves for ETHERIA.",
};

export default function AccountPage() {
  return (
    <SubpageShell
      eyebrow="Traveler Record"
      title="Account & Saves"
      subtitle="Play immediately with local browser saves or connect Supabase for cloud sync."
    >
      <AccountPanel />
    </SubpageShell>
  );
}
