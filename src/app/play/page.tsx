import type { Metadata } from "next";
import { PlayViewportHost } from "@/components/shell/PlayViewportHost";

export const metadata: Metadata = {
  title: "Enter the World",
  description: "Client-side runtime shell for ETHERIA.",
};

export default function PlayPage() {
  return <PlayViewportHost />;
}
