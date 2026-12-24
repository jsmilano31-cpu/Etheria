import type { Metadata } from "next";
import { SettingsPageShell } from "@/components/shell/SettingsPageShell";

export const metadata: Metadata = {
  title: "Options",
  description: "Display, audio, controls, and graphics options for ETHERIA.",
};

export default function SettingsPage() {
  return <SettingsPageShell />;
}
