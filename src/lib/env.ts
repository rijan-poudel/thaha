// Server-side environment access for the wall. Deliberately tiny — the whole
// privacy posture of this product is "we hold as little as possible", so the
// config surface is three variables.
import "server-only";

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/**
 * Supabase credentials for PUBLIC content storage (the rants themselves).
 * Absent credentials are a normal, supported state: the wall runs in demo
 * mode (seeded, in-memory) instead of failing.
 */
export function supabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

/**
 * Secret used to sign proof-of-student tokens. REQUIRED in production so the
 * verify API fails closed; dev falls back to a stable local-only secret.
 */
export function verifySecret(): string | null {
  const secret = process.env.VERIFY_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV !== "production") {
    return "dev-only-secret-do-not-ship";
  }
  return null;
}
