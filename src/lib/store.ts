// The wall's storage. Two backends, one interface:
//   * supabase — when NEXT_PUBLIC_SUPABASE_URL + anon key are set. Stores ONLY
//     published rant content. No identity columns exist in the schema; the
//     felt-dedup table is keyed by the random per-verification pseudo id.
//   * demo — in-memory seed for local dev and previews. Restarts reset it.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./env";
import { DEMO_RANTS } from "./data/rants";
import { getCollege } from "./data/colleges";
import { MOODS, type CollegeStats, type Mood, type Rant } from "./data/types";

export type StorageMode = "supabase" | "demo";

let client: SupabaseClient | null | undefined;
function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const config = supabaseConfig();
  client = config ? createClient(config.url, config.anonKey) : null;
  return client;
}

export function storageMode(): StorageMode {
  return db() ? "supabase" : "demo";
}

// ---------------------------------------------------------------
// demo (in-memory) backend
// ---------------------------------------------------------------

const mem = {
  rants: [...DEMO_RANTS],
  /** `${rantId}:${pseudo}` -> line index of the first felt */
  felts: new Map<string, number>(),
};

function rowToRant(row: Record<string, unknown>): Rant {
  return {
    id: String(row.id),
    college: String(row.college),
    body: String(row.body),
    mood: String(row.mood) as Mood,
    felt: Number(row.felt ?? 0),
    hot: (row.hot ?? {}) as Record<string, number>,
    flags: Number(row.flags ?? 0),
    hidden: Boolean(row.hidden),
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

// ---------------------------------------------------------------
// public interface
// ---------------------------------------------------------------

export async function listRants(college?: string, limit = 300): Promise<Rant[]> {
  const supabase = db();
  if (supabase) {
    let query = supabase
      .from("rants")
      .select("*")
      .eq("hidden", false)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (college) query = query.eq("college", college);
    const { data, error } = await query;
    if (error) throw new Error(`wall read failed: ${error.message}`);
    return (data ?? []).map(rowToRant);
  }
  return mem.rants
    .filter((r) => !r.hidden && (!college || r.college === college))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export interface NewRant {
  college: string;
  body: string;
  mood: Mood;
}

export async function createRant(input: NewRant, pseudo: string): Promise<Rant> {
  if (!getCollege(input.college)) throw new Error("unknown college");
  const body = input.body.trim();
  if (body.length < 10 || body.length > 400) throw new Error("rant must be 10–400 characters");
  if (!MOODS.includes(input.mood)) throw new Error("unknown mood");

  const supabase = db();
  if (supabase) {
    const { data, error } = await supabase
      .from("rants")
      .insert({ college: input.college, body, mood: input.mood })
      .select("*")
      .single();
    if (error) throw new Error(`wall write failed: ${error.message}`);
    return rowToRant(data);
  }
  const rant: Rant = {
    id: `live-${Date.now().toString(36)}-${pseudo.slice(0, 8)}`,
    college: input.college,
    body,
    mood: input.mood,
    felt: 0,
    hot: {},
    flags: 0,
    hidden: false,
    createdAt: new Date().toISOString(),
  };
  mem.rants.unshift(rant);
  return rant;
}

/** Marks a line as felt. Returns null when this pseudo already felt this rant. */
export async function addFelt(
  rantId: string,
  pseudo: string,
  line: number,
): Promise<{ felt: number; line: number } | null> {
  const supabase = db();
  if (supabase) {
    const { data, error } = await supabase.rpc("increment_felt", {
      p_rant_id: rantId,
      p_pseudo: pseudo,
      p_line: line,
    });
    if (error) throw new Error(`felt failed: ${error.message}`);
    const value = Number(data);
    return value < 0 ? null : { felt: value, line };
  }
  const rant = mem.rants.find((r) => r.id === rantId && !r.hidden);
  if (!rant) throw new Error("rant not found");
  const key = `${rantId}:${pseudo}`;
  if (mem.felts.has(key)) return null;
  mem.felts.set(key, line);
  rant.felt += 1;
  if (line >= 0) {
    const k = String(line);
    rant.hot[k] = (rant.hot[k] ?? 0) + 1;
  }
  return { felt: rant.felt, line };
}

/** Flags a rant. Auto-hides at 5 flags. Returns the new flag count (null when hidden). */
export async function flagRant(rantId: string): Promise<{ flags: number; hidden: boolean }> {
  const supabase = db();
  if (supabase) {
    const { data, error } = await supabase.rpc("flag_rant", { p_rant_id: rantId });
    if (error) throw new Error(`flag failed: ${error.message}`);
    const flags = Number(data);
    return { flags, hidden: flags >= 5 };
  }
  const rant = mem.rants.find((r) => r.id === rantId);
  if (!rant) throw new Error("rant not found");
  rant.flags += 1;
  rant.hidden = rant.flags >= 5;
  return { flags: rant.flags, hidden: rant.hidden };
}

export async function collegeStats(): Promise<CollegeStats[]> {
  const rants = await listRants(undefined, 2000);
  const byCollege = new Map<string, CollegeStats>();
  for (const slug of new Set(rants.map((r) => r.college))) {
    byCollege.set(slug, {
      college: slug,
      count: 0,
      felt: 0,
      moods: Object.fromEntries(MOODS.map((m) => [m, 0])) as Record<Mood, number>,
    });
  }
  for (const r of rants) {
    const stats = byCollege.get(r.college);
    if (!stats) continue;
    stats.count += 1;
    stats.felt += r.felt;
    stats.moods[r.mood] += 1;
  }
  return [...byCollege.values()];
}
