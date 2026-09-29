// ---------------------------------------------------------------------------
// Central, validated environment access. Server-only — importing this module
// from a client component is a build error thanks to the `server-only` marker,
// which is what guarantees SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY can
// never be inlined into the browser bundle.
// ---------------------------------------------------------------------------
import "server-only";
import { z } from "zod";
import { loggers } from "@/lib/observability/logger";

// treat an empty string as "not set" (common when .env.example is copied and
// values are left blank).
const maybeUrl = z.preprocess((v) => (v === "" ? undefined : v), z.string().url().optional());
const maybeKey = z.preprocess((v) => (v === "" ? undefined : v), z.string().min(1).optional());

const EnvSchema = z.object({
  // No `.default("development")`. Defaulting this to "development" made
  // guards.ts treat an env-var-less production deploy as dev, which fail-opened
  // the admin gate. An unrecognised/absent NODE_ENV must fail closed.
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),

  // ---- data source mode (see src/lib/data/repository.ts) ----
  DATA_SOURCE: z.enum(["seed", "supabase", "hybrid"]).default("seed"),

  // ---- admin panel (temporary pre-RBAC feature switch; not production auth) ----
  ENABLE_ADMIN: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),

  // ---- Supabase project URL — either provider naming scheme is accepted ----
  NEXT_PUBLIC_SUPABASE_URL: maybeUrl, // browser-inlinable (publishable)
  SUPABASE_URL: maybeUrl,             // server-side equivalent

  // ---- publishable (anon) keys — safe in the browser ----
  NEXT_PUBLIC_SUPABASE_ANON_KEY: maybeKey,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: maybeKey,
  SUPABASE_ANON_KEY: maybeKey,
  SUPABASE_PUBLISHABLE_KEY: maybeKey,

  // ---- secret (service-role) key — SERVER-ONLY, never NEXT_PUBLIC_ ----
  SUPABASE_SERVICE_ROLE_KEY: maybeKey,
  SUPABASE_SECRET_KEY: maybeKey,

  // ---- log verbosity: debug | info | warn | error ----
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).optional(),
});

export type Env = z.infer<typeof EnvSchema>;

export type DataSource = "seed" | "supabase" | "hybrid";

let cached: Env | null = null;
let warned = false;

/** Parsed env snapshot. Throws (fail-fast) on invalid configuration at boot. */
export function getEnv(): Env {
  if (cached) return cached;

  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => `  · ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    loggers.db.error("invalid environment configuration", { detail });
    throw new Error("Invalid environment configuration — fix the variables above before booting.");
  }

  cached = parsed.data;
  return cached;
}

/**
 * Effective runtime mode. NODE_ENV is absent in some production deploys; the
 * only safe assumption there is "not development", which keeps every
 * development-only branch (notably the admin gate) closed.
 */
export function isDevelopment(): boolean {
  return getEnv().NODE_ENV === "development";
}

export interface SupabaseConfig {
  url: string;
  publishableKey: string;
  secretKey: string | null;
}

/**
 * Resolves the Supabase configuration across both provider naming schemes.
 *
 *   url          NEXT_PUBLIC_SUPABASE_URL | SUPABASE_URL
 *   publishable  NEXT_PUBLIC_SUPABASE_ANON_KEY | NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 *                | SUPABASE_ANON_KEY | SUPABASE_PUBLISHABLE_KEY
 *   secret       SUPABASE_SERVICE_ROLE_KEY | SUPABASE_SECRET_KEY   (server-only)
 *
 * Returns null when the needed values are absent. Error messages name only the
 * VARIABLES, never their values, and never include the secret itself.
 */
export function getSupabaseConfig(need: "publishable" | "full" = "publishable"): SupabaseConfig | null {
  const env = getEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL ?? env.SUPABASE_URL;
  const publishableKey =
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    env.SUPABASE_ANON_KEY ??
    env.SUPABASE_PUBLISHABLE_KEY;
  const secretKey = env.SUPABASE_SERVICE_ROLE_KEY ?? env.SUPABASE_SECRET_KEY ?? null;

  const okUrl = Boolean(url);
  const okPublishable = Boolean(publishableKey);
  const okSecret = need !== "full" || Boolean(secretKey);

  if (!okUrl || !okPublishable || !okSecret) {
    const missing: string[] = [];
    if (!okUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL)");
    if (!okPublishable)
      missing.push(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY variants)",
      );
    if (need === "full" && !okSecret)
      missing.push("SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)");
    // Warn ONCE per process. This runs on every request in seed mode, and the
    // repetition buried real errors in build output.
    if (!warned) {
      warned = true;
      loggers.db.warn("supabase configuration incomplete", {
        missing,
        need,
        dataSource: env.DATA_SOURCE,
      });
    }
    return null;
  }
  // the guard above proves url/publishableKey are present; secretKey stays nullable.
  return { url: url!, publishableKey: publishableKey!, secretKey };
}

/** Throws when the data-source mode needs Supabase but the credentials are absent. */
export function requireSupabase(need: "publishable" | "full" = "publishable"): SupabaseConfig {
  const config = getSupabaseConfig(need);
  if (!config) {
    throw new Error(
      `DATA_SOURCE=${getEnv().DATA_SOURCE} requires Supabase credentials that are not configured. ` +
        `Check your .env.local — see .env.example for the variables.`,
    );
  }
  return config;
}

export function getDataSource(): DataSource {
  return getEnv().DATA_SOURCE;
}