import { describe, expect, it } from "vitest";
import { getServerEnv, parsePublicEnv, parseServerEnv } from "@/lib/env";

describe("environment validation", () => {
  it("applies safe defaults when optional environment variables are unset or blank", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_ENV: undefined,
      NEXT_PUBLIC_ENABLE_DEBUG: undefined,
      NEXT_PUBLIC_SITE_URL: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
    });

    expect(env.NEXT_PUBLIC_APP_ENV).toBe("development");
    expect(env.NEXT_PUBLIC_ENABLE_DEBUG).toBe(false);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeUndefined();
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeUndefined();
  });

  it("parses valid custom public variables", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_ENV: "preview",
      NEXT_PUBLIC_ENABLE_DEBUG: "true",
      NEXT_PUBLIC_SITE_URL: "https://etheria.example.com",
      NEXT_PUBLIC_SUPABASE_URL: "https://project-ref.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-placeholder",
    });

    expect(env.NEXT_PUBLIC_APP_ENV).toBe("preview");
    expect(env.NEXT_PUBLIC_ENABLE_DEBUG).toBe(true);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://etheria.example.com");
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe("https://project-ref.supabase.co");
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe("anon-key-placeholder");
  });

  it("rejects malformed URLs in public environment config", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_SITE_URL: "not-a-url",
      }),
    ).toThrow(/Invalid public environment configuration/);

    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "invalid-url",
      }),
    ).toThrow(/Invalid public environment configuration/);
  });

  it("parses server-only secrets safely on the server", () => {
    const serverEnv = parseServerEnv({
      NEXT_PUBLIC_APP_ENV: "production",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-placeholder",
    });

    expect(serverEnv.NEXT_PUBLIC_APP_ENV).toBe("production");
    expect(serverEnv.SUPABASE_SERVICE_ROLE_KEY).toBe("service-role-placeholder");
  });

  it("automatically resolves Vercel deployment URLs when NEXT_PUBLIC_SITE_URL is unset", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_VERCEL_URL: "etheria-preview-123.vercel.app",
      NEXT_PUBLIC_VERCEL_ENV: "preview",
    });

    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://etheria-preview-123.vercel.app");
    expect(env.NEXT_PUBLIC_APP_ENV).toBe("preview");
  });

  it("blocks getServerEnv() when called inside a browser runtime", () => {
    expect(() => getServerEnv()).toThrow(/cannot be called in a browser runtime/i);
  });
});
