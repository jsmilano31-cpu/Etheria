import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { getPublicEnv } from "@/lib/env";
import "@/styles/globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cinzel",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const publicEnv = getPublicEnv();

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: "ETHERIA — A world worth getting lost in.",
    template: "%s | ETHERIA",
  },
  description:
    "A browser-based third-person fantasy exploration game set across The Nexus, Verdant Hollow, ancient ruins, and the quiet mystery of The Great Silence.",
  openGraph: {
    type: "website",
    title: "ETHERIA — A world worth getting lost in.",
    description:
      "Explore The Nexus and Verdant Hollow, encounter creatures, claim the Verdant Sigil, and uncover The Great Silence directly in your browser.",
    siteName: "ETHERIA",
  },
  twitter: {
    card: "summary_large_image",
    title: "ETHERIA — A world worth getting lost in.",
    description:
      "Stylized low-poly third-person fantasy exploration universe playable directly in your browser.",
  },
};

export const viewport: Viewport = {
  themeColor: "#060b0a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cinzel.variable} ${cormorant.variable} ${inter.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen overflow-x-hidden bg-[#060b0a] text-[#eef2ea] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
