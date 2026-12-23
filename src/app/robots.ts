import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const { NEXT_PUBLIC_SITE_URL } = getPublicEnv();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/sitemap.xml`,
  };
}
