import type { Metadata } from "next";
import { SettingsPanel } from "@/components/shell/SettingsPanel";
import { SubpageShell } from "@/components/shell/SubpageShell";

export const metadata: Metadata = {
  title: "Settings",
  description: "Display and accessibility preferences for ETHERIA.",
};

export default function SettingsPage() {
  return (
    <SubpageShell
      eyebrow="Preferences"
      title="Settings"
      subtitle="Configure display and accessibility options for the exploration shell."
    >
      <SettingsPanel />
    </SubpageShell>
  );
}
