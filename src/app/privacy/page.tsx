import type { Metadata } from "next";
import { SubpageShell } from "@/components/shell/SubpageShell";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy notice for ETHERIA.",
};

export default function PrivacyPage() {
  return (
    <SubpageShell eyebrow="Notice" title="Privacy" subtitle="Zero external data collection.">
      <p>
        ETHERIA stores your saved journey progress and display/audio preferences locally inside your
        browser&apos;s storage.
      </p>
      <p>
        No accounts, analytics trackers, or external database transmissions are active during this
        release. Clearing site storage or resetting your local save removes all stored progress.
      </p>
    </SubpageShell>
  );
}
