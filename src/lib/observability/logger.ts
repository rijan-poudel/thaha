// ---------------------------------------------------------------------------
// Minimal observability seam. NOT a stack — just structured log boundaries so
// future monitoring has a single place to attach to.
//
// Contract:
//   * every subsystem logs through createLogger(namespace) — never console.*
//     scattered through components.
//   * verification material is the single forbidden category: legal names,
//     student ids, emails, document hashes and evidence object keys. Because
//     forgetting is the failure mode, createLogger() sanitises every `meta`
//     value on the way to `emit` — callers cannot bypass it by passing an
//     object with a nested string.
//   * transports: console in dev/staging today. In production, attach a
//     transport to `emit` (Sentry/OTel/etc.) — nothing else needs to change.
// ---------------------------------------------------------------------------
import "server-only";

type Level = "debug" | "info" | "warn" | "error";

/**
 * Keys whose values are never logged, whatever they contain. Covers the four
 * forbidden verification categories explicitly, plus the obvious neighbours.
 */
const FORBIDDEN_KEYS = new Set([
  "email",
  "password",
  "token",
  "access_token",
  "refresh_token",
  "code",
  "otp",
  "secret",
  "secretkey",
  "authorization",
  "cookie",
  "legalname",
  "legal_name",
  "fullname",
  "full_name",
  "realname",
  "real_name",
  "name",
  "studentid",
  "student_id",
  "rollno",
  "roll_no",
  "document",
  "documenturl",
  "document_url",
  "documenthash",
  "document_hash",
  "sha256",
  "evidence",
  "evidence_object_key",
  "evidence_sha256",
  "evidenceurl",
  "evidence_url",
  "evidencepath",
  "evidence_path",
  "file",
  "filename",
  "file_name",
  "note",
  "notes",
]);

const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g;
const SHA_RE = /\b[0-9a-f]{32,}\b/gi;
const LONG_DIGITS_RE = /\b\d{6,}\b/g;
const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const NEPALI_STUDENT_ID_RE = /\b\d{3}[\s-]?\d{3,7}\b/g;

/**
 * Scrub a value for logging. Strings are pattern-scrubbed; objects/arrays are
 * walked with forbidden keys dropped. Anything unrecognised becomes its type
 * name rather than its content — an unknown object is a signal to add a rule,
 * not a reason to print whatever it holds.
 */
export const redact = (value: unknown, depth = 0): unknown => {
  if (value == null) return value;
  if (typeof value === "string") {
    return value
      .replace(EMAIL_RE, "[email]")
      .replace(UUID_RE, "[uuid]")
      .replace(SHA_RE, "[hash]")
      .replace(NEPALI_STUDENT_ID_RE, "[id]")
      .replace(LONG_DIGITS_RE, "[number]");
  }
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint" || typeof value === "symbol") return typeof value;
  if (typeof value === "function") return "[fn]";
  if (depth >= 4) return "[deep]";
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((v) => redact(v, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>).slice(0, 40)) {
      out[k] = FORBIDDEN_KEYS.has(k.toLowerCase()) ? "[redacted]" : redact(v, depth + 1);
    }
    return out;
  }
  return typeof value;
};

export interface LogRecord {
  ts: string;
  namespace: string;
  level: Level;
  message: string;
  meta?: Record<string, unknown>;
}

const LEVEL_RANK: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function minLevel(): Level {
  if (process.env.NODE_ENV === "production") return "info";
  if (process.env.NODE_ENV === "test") return "error";
  return process.env.LOG_LEVEL && process.env.LOG_LEVEL in LEVEL_RANK
    ? (process.env.LOG_LEVEL as Level)
    : "debug";
}

/** Override point for a real transport (Sentry/OTel). Default: structured console. */
export const emit = (record: LogRecord): void => {
  if (LEVEL_RANK[record.level] < LEVEL_RANK[minLevel()]) return;
  const line = `[${record.ts}] ${record.level.toUpperCase()} ${record.namespace} ${record.message}`;
  if (record.level === "error") console.error(line, record.meta ?? "");
  else if (record.level === "warn") console.warn(line, record.meta ?? "");
  else console.info(line, record.meta ?? "");
};

export interface Logger {
  namespace: string;
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
  /** Returns a logger that stamps `bindings` onto every record. */
  child(bindings: Record<string, unknown>): Logger;
}

export function createLogger(namespace: string): Logger {
  const write =
    (level: Level, bindings: Record<string, unknown>) =>
    (message: string, meta?: Record<string, unknown>) =>
      emit({
        ts: new Date().toISOString(),
        namespace,
        level,
        message,
        // Always sanitise: the contract is that nothing forbidden can reach a
        // transport, not that callers remember to scrub first.
        meta: Object.keys(bindings).length || meta
          ? (redact({ ...bindings, ...(meta ?? {}) }) as Record<string, unknown>)
          : undefined,
      });

  const build = (bindings: Record<string, unknown>): Logger => ({
    namespace,
    debug: write("debug", bindings),
    info: write("info", bindings),
    warn: write("warn", bindings),
    error: write("error", bindings),
    child: (extra) => build({ ...bindings, ...extra }),
  });

  return build({});
}

// Well-known namespaces — use these inside their subsystems so logs are greppable.
export const loggers = {
  ingest: createLogger("ingest"),
  moderation: createLogger("moderation"),
  auth: createLogger("auth"),
  verification: createLogger("verification"),
  aggregation: createLogger("aggregation"),
  db: createLogger("db"),
  votes: createLogger("votes"),
  http: createLogger("http"),
};
