import { describe, expect, it } from "vitest";
import { getServerEnv, parsePublicEnv, parseServerEnv } from "@/lib/env";

describe("environment validation", () => {
  it("applies safe defaults when optional environment variables are unset or blank", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_ENV: undefined,
      NEXT_PUBLIC_ENABLE_DEBUG: undefined,
      NEXT_PUBLIC_SITE_URL: "",
    });

    expect(env.NEXT_PUBLIC_APP_ENV).toBe("development");
    expect(env.NEXT_PUBLIC_ENABLE_DEBUG).toBe(false);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });

  it("parses valid custom public variables", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_ENV: "preview",
      NEXT_PUBLIC_ENABLE_DEBUG: "true",
      NEXT_PUBLIC_SITE_URL: "https://etheria.example.com",
    });

    expect(env.NEXT_PUBLIC_APP_ENV).toBe("preview");
    expect(env.NEXT_PUBLIC_ENABLE_DEBUG).toBe(true);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://etheria.example.com");
  });

  it("rejects malformed URLs in public environment config", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_SITE_URL: "not-a-url",
      }),
    ).toThrow(/Invalid public environment configuration/);
  });

  it("parses server environment configuration cleanly", () => {
    const serverEnv = parseServerEnv({
      NEXT_PUBLIC_APP_ENV: "production",
      VERCEL_URL: "etheria.vercel.app",
    });

    expect(serverEnv.NEXT_PUBLIC_APP_ENV).toBe("production");
    expect(serverEnv.NEXT_PUBLIC_SITE_URL).toBe("https://etheria.vercel.app");
  });

  it("automatically resolves Vercel deployment URLs when NEXT_PUBLIC_SITE_URL is unset", () => {
    const previewEnv = parsePublicEnv({
      NEXT_PUBLIC_VERCEL_URL: "etheria-preview-123.vercel.app",
      NEXT_PUBLIC_VERCEL_ENV: "preview",
    });

    expect(previewEnv.NEXT_PUBLIC_SITE_URL).toBe("https://etheria-preview-123.vercel.app");
    expect(previewEnv.NEXT_PUBLIC_APP_ENV).toBe("preview");

    const prodEnv = parsePublicEnv({
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "etheria.vercel.app",
      VERCEL_URL: "etheria-hash123.vercel.app",
    });

    expect(prodEnv.NEXT_PUBLIC_SITE_URL).toBe("https://etheria.vercel.app");
    expect(prodEnv.NEXT_PUBLIC_APP_ENV).toBe("production");
  });

  it("blocks getServerEnv() when called inside a browser runtime", () => {
    expect(() => getServerEnv()).toThrow(/cannot be called in a browser runtime/i);
  });
});
