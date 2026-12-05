import "server-only";
import { IDEAS, type Guide, type Idea, type Kind } from "@/lib/ideas";
import { GUIDES } from "@/lib/guides";

export interface Filters {
  time: 1 | 2 | 3;
  kind: "any" | Kind;
  diff: "any" | "Beginner" | "Intermediate";
}

export function parseFilters(raw: unknown): Filters {
  const r = (raw ?? {}) as Record<string, unknown>;
  const time = [1, 2, 3].includes(Number(r.time)) ? (Number(r.time) as 1 | 2 | 3) : 3;
  const kind = ["invest", "trend", "swing", "pattern", "auto"].includes(String(r.kind)) ? (r.kind as Kind) : "any";
  const diff = ["Beginner", "Intermediate"].includes(String(r.diff)) ? (r.diff as Filters["diff"]) : "any";
  return { time, kind, diff };
}

/** Strategies that fit: need no more attention than the time picked, and match type and level. */
export function matching(f: Filters): Idea[] {
  return IDEAS.filter(
    (i) =>
      i.time <= f.time &&
      (f.kind === "any" || i.kind === f.kind) &&
      (f.diff === "any" || i.diff === f.diff),
  );
}

function random<T>(list: T[]): T {
  return list[crypto.getRandomValues(new Uint32Array(1))[0] % list.length];
}

/**
 * Picks an idea this person hasn't landed on yet. `seen` is their history, oldest first.
 * Once they have seen every idea that fits the filters, the ideas come round again starting with the
 * ones they saw longest ago (`cycled` is true so the page can say so), never the one they just had.
 */
export function pick(f: Filters, seen: string[] = []): { idea: Idea; cycled: boolean } | null {
  const pool = matching(f);
  if (!pool.length) return null;
  const lastAt = new Map<string, number>();
  seen.forEach((id, i) => lastAt.set(id, i));
  const fresh = pool.filter((i) => !lastAt.has(i.id));
  if (fresh.length) return { idea: random(fresh), cycled: false };
  const oldestFirst = [...pool].sort((a, b) => lastAt.get(a.id)! - lastAt.get(b.id)!);
  return { idea: random(oldestFirst.slice(0, Math.max(1, Math.ceil(pool.length / 3)))), cycled: true };
}

export interface LandedIdea {
  id: string;
  name: string;
  plain: string;
  how: string;
  real: string;
  style: string;
  tf: string;
  effort: string;
  time: 1 | 2 | 3;
  diff: string;
  guide: Guide;
}

export function landed(idea: Idea): LandedIdea {
  const { id, name, plain, how, real, style, tf, effort, time, diff } = idea;
  return { id, name, plain, how, real, style, tf, effort, time, diff, guide: GUIDES[id] };
}

export function byId(id: string | null): Idea | null {
  // Ids from before the switch to trading strategies no longer exist and simply give null.
  return id ? IDEAS.find((i) => i.id === id) ?? null : null;
}

/** Just the names, for the reel to flick through. */
export const REEL_NAMES = IDEAS.map((i) => i.name);
