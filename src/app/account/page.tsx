import type { Metadata } from "next";
import { AccountPanel } from "@/components/shell/AccountPanel";
import { SubpageShell } from "@/components/shell/SubpageShell";

export const metadata: Metadata = {
  title: "Saved Journey",
  description: "Manage your locally saved exploration progress for ETHERIA.",
};

export default function AccountPage() {
  return (
    <SubpageShell
      eyebrow="Traveler Record"
      title="Saved Journey"
      subtitle="Your discoveries, artifacts, and region progress are saved directly in this browser."
    >
      <AccountPanel />
    </SubpageShell>
  );
}
