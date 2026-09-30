import { storageMode } from "@/lib/store";

/** Shown wherever live data is demo-only, so nobody mistakes it for production. */
export function ModeNote() {
  if (storageMode() === "supabase") return null;
  return (
    <span className="chip chip-outline" title="Set Supabase env vars to make the wall persistent">
      <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
      demo wall — resets when the server does
    </span>
  );
}
