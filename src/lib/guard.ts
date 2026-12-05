import "server-only";
import { NextResponse } from "next/server";
import { DEMO } from "@/lib/config";
import { supabaseAdmin } from "@/lib/supabase/server";
import { networkHash } from "@/lib/wallet";

/**
 * Rate limiting. Every API route calls `tooMany` first, so one visitor (counted by their scrambled
 * network address) can't hammer the site, the database or Stripe.
 *
 * Two layers: a counter in this server's memory (always on, stops bursts) and a counter in the
 * database (`rate_hit` in supabase/migrations/0005_lockdown.sql), which is shared by every server.
 * Until that file has been run in Supabase the database layer is skipped and the memory layer still works.
 */
type Slot = { n: number; reset: number };
const g = globalThis as unknown as { __spinRate?: Map<string, Slot>; __spinRateDbOffUntil?: number };
const mem = (g.__spinRate ??= new Map());

function memHit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (mem.size > 20000) for (const [k, s] of mem) if (s.reset <= now) mem.delete(k);
  let s = mem.get(key);
  if (!s || s.reset <= now) mem.set(key, (s = { n: 0, reset: now + windowMs }));
  s.n++;
  return s.n <= limit;
}

async function dbHit(key: string, limit: number, windowSec: number): Promise<boolean> {
  if (DEMO || (g.__spinRateDbOffUntil ?? 0) > Date.now()) return true;
  try {
    const { data, error } = await supabaseAdmin().rpc("rate_hit", { p_key: key, p_window: windowSec, p_limit: limit });
    if (error) {
      // Not set up yet (or the database is having a moment): don't block real visitors, try again later.
      g.__spinRateDbOffUntil = Date.now() + 5 * 60 * 1000;
      return true;
    }
    return data !== false;
  } catch {
    return true;
  }
}

/**
 * Returns a 429 response when this visitor has called `name` more than `limit` times in `windowSec`
 * seconds, otherwise null. Pass shared=false for cheap read-only routes (memory counter only, no database trip). Use: `const slow = await tooMany("spin", 20); if (slow) return slow;`
 */
export async function tooMany(name: string, limit: number, windowSec = 60, shared = true): Promise<NextResponse | null> {
  const key = `${name}:${await networkHash()}`;
  const ok = memHit(key, limit, windowSec * 1000) && (!shared || (await dbHit(key, limit, windowSec)));
  if (ok) return null;
  return NextResponse.json(
    { error: "Too many tries. Wait a minute and try again.", slow: true },
    { status: 429, headers: { "retry-after": String(windowSec) } },
  );
}
