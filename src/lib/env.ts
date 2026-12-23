import { z } from "zod";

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
});

export const serverEnvSchema = publicEnvSchema;

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parsePublicEnv(raw: Record<string, string | undefined>): PublicEnv {
  const isProdDeploy =
    raw.NEXT_PUBLIC_VERCEL_ENV === "production" || raw.VERCEL_ENV === "production";
  const vercelHost = isProdDeploy
    ? (raw.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ??
      raw.VERCEL_PROJECT_PRODUCTION_URL ??
      raw.NEXT_PUBLIC_VERCEL_URL ??
      raw.VERCEL_URL)
    : (raw.NEXT_PUBLIC_VERCEL_URL ?? raw.VERCEL_URL);

  const resolvedSiteUrl =
    raw.NEXT_PUBLIC_SITE_URL && raw.NEXT_PUBLIC_SITE_URL.trim().length > 0
      ? raw.NEXT_PUBLIC_SITE_URL
      : (normalizeVercelUrl(vercelHost) ?? "http://localhost:3000");

  const rawVercelEnv = raw.NEXT_PUBLIC_VERCEL_ENV ?? raw.VERCEL_ENV;
  const resolvedAppEnv =
    raw.NEXT_PUBLIC_APP_ENV ??
    (rawVercelEnv === "production" || rawVercelEnv === "preview" || rawVercelEnv === "development"
      ? rawVercelEnv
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
  return parsePublicEnv(raw);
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
    NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL:
      process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
    NEXT_PUBLIC_VERCEL_URL: process.env.NEXT_PUBLIC_VERCEL_URL,
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
    VERCEL_PROJECT_PRODUCTION_URL:
      typeof window === "undefined" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined,
    VERCEL_URL: typeof window === "undefined" ? process.env.VERCEL_URL : undefined,
    VERCEL_ENV: typeof window === "undefined" ? process.env.VERCEL_ENV : undefined,
  });

  return cachedPublicEnv;
}

/**
 * Returns validated server-only environment configuration.
 * Throws immediately if accessed from browser code.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() cannot be called in a browser runtime.");
  }

  return parseServerEnv({
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
    NEXT_PUBLIC_ENABLE_DEBUG: process.env.NEXT_PUBLIC_ENABLE_DEBUG,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL:
      process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
    NEXT_PUBLIC_VERCEL_URL: process.env.NEXT_PUBLIC_VERCEL_URL,
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
    VERCEL_URL: process.env.VERCEL_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
  });
}

export function resetEnvCacheForTests(): void {
  cachedPublicEnv = null;
}
