import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine((value) => value === undefined || z.url().safeParse(value).success, {
    message: "Must be a valid URL when provided",
  });

const optionalNonEmptyString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const booleanFlagSchema = z
  .enum(["true", "false"])
  .optional()
  .default("false")
  .transform((value) => value === "true");

function normalizeVercelUrl(rawHost: string | undefined): string | undefined {
  const trimmed = rawHost?.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "preview", "production"])
    .optional()
    .default("development"),
  NEXT_PUBLIC_ENABLE_DEBUG: booleanFlagSchema,
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : "http://localhost:3000"))
    .refine((value) => z.url().safeParse(value).success, {
      message: "NEXT_PUBLIC_SITE_URL must be a valid URL",
    }),
  NEXT_PUBLIC_SUPABASE_URL: optionalUrlSchema,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalNonEmptyString,
});

export const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: optionalNonEmptyString,
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parsePublicEnv(raw: Record<string, string | undefined>): PublicEnv {
  const resolvedSiteUrl =
    raw.NEXT_PUBLIC_SITE_URL && raw.NEXT_PUBLIC_SITE_URL.trim().length > 0
      ? raw.NEXT_PUBLIC_SITE_URL
      : (normalizeVercelUrl(raw.NEXT_PUBLIC_VERCEL_URL ?? raw.VERCEL_URL) ??
        "http://localhost:3000");

  const resolvedAppEnv =
    raw.NEXT_PUBLIC_APP_ENV ??
    (raw.NEXT_PUBLIC_VERCEL_ENV === "production" ||
    raw.NEXT_PUBLIC_VERCEL_ENV === "preview" ||
    raw.NEXT_PUBLIC_VERCEL_ENV === "development"
      ? raw.NEXT_PUBLIC_VERCEL_ENV
      : undefined);

  const result = publicEnvSchema.safeParse({
    ...raw,
    NEXT_PUBLIC_APP_ENV: resolvedAppEnv,
    NEXT_PUBLIC_SITE_URL: resolvedSiteUrl,
  });

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid public environment configuration: ${formatted}`);
  }
  return result.data;
}

export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  const publicData = parsePublicEnv(raw);
  const result = serverEnvSchema.safeParse({
    ...raw,
    NEXT_PUBLIC_APP_ENV: publicData.NEXT_PUBLIC_APP_ENV,
    NEXT_PUBLIC_ENABLE_DEBUG: publicData.NEXT_PUBLIC_ENABLE_DEBUG ? "true" : "false",
    NEXT_PUBLIC_SITE_URL: publicData.NEXT_PUBLIC_SITE_URL,
  });
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${formatted}`);
  }
  return result.data;
}

let cachedPublicEnv: PublicEnv | null = null;

/**
 * Returns validated browser-safe environment configuration.
 * Uses explicit property access so Next.js statically inlines NEXT_PUBLIC_* values
 * and automatically resolves Vercel preview/production URLs when deployed on Vercel.
 */
export function getPublicEnv(): PublicEnv {
  if (cachedPublicEnv) {
    return cachedPublicEnv;
  }

  cachedPublicEnv = parsePublicEnv({
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
    NEXT_PUBLIC_ENABLE_DEBUG: process.env.NEXT_PUBLIC_ENABLE_DEBUG,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_VERCEL_URL: process.env.NEXT_PUBLIC_VERCEL_URL,
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
    VERCEL_URL: typeof window === "undefined" ? process.env.VERCEL_URL : undefined,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  return cachedPublicEnv;
}

/**
 * Returns validated server-only environment configuration.
 * Throws immediately if accessed from browser code to prevent secret leakage.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() cannot be called in a browser runtime.");
  }

  return parseServerEnv({
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
    NEXT_PUBLIC_ENABLE_DEBUG: process.env.NEXT_PUBLIC_ENABLE_DEBUG,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_VERCEL_URL: process.env.NEXT_PUBLIC_VERCEL_URL,
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
    VERCEL_URL: process.env.VERCEL_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
}

export function resetEnvCacheForTests(): void {
  cachedPublicEnv = null;
}
