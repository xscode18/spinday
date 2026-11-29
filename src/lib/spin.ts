import "server-only";
import { IDEAS, type Guide, type Idea, type Kind } from "@/lib/ideas";
import { GUIDES } from "@/lib/guides";

export interface Filters {
  time: 1 | 2 | 3;
  budget: 0 | 20;
  kind: "any" | Kind;
  diff: "any" | "Easy" | "Medium";
}

export function parseFilters(raw: unknown): Filters {
  const r = (raw ?? {}) as Record<string, unknown>;
  const time = [1, 2, 3].includes(Number(r.time)) ? (Number(r.time) as 1 | 2 | 3) : 3;
  const budget = Number(r.budget) === 0 ? 0 : 20;
  const kind = ["products", "content", "store", "apps"].includes(String(r.kind)) ? (r.kind as Kind) : "any";
  const diff = ["Easy", "Medium"].includes(String(r.diff)) ? (r.diff as Filters["diff"]) : "any";
  return { time, budget, kind, diff };
}

/** Ideas that fit: take no longer than the time picked, cost no more than the budget, match type and level. */
export function matching(f: Filters): Idea[] {
  return IDEAS.filter(
    (i) =>
      i.time <= f.time &&
      i.budget <= f.budget &&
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

export type PlanPayload =
  | { kind: "full"; guide: Guide }
  | { kind: "short"; steps: string[]; tools: string[] };

export interface LandedIdea {
  id: string;
  name: string;
  plain: string;
  how: string;
  real: string;
  earn: string;
  later: string;
  laterWhen: string;
  cost: string;
  time: 1 | 2 | 3;
  diff: string;
  plan: PlanPayload;
}

export function landed(idea: Idea): LandedIdea {
  const guide = GUIDES[idea.id];
  return {
    id: idea.id,
    name: idea.name,
    plain: idea.plain,
    how: idea.how,
    real: idea.real,
    earn: idea.earn,
    later: idea.later,
    laterWhen: idea.laterWhen,
    cost: idea.cost,
    time: idea.time,
    diff: idea.diff,
    plan: guide ? { kind: "full", guide } : { kind: "short", steps: idea.steps, tools: idea.tools },
  };
}

export function byId(id: string | null): Idea | null {
  return id ? IDEAS.find((i) => i.id === id) ?? null : null;
}

/** Just the names, for the reel to flick through. */
export const REEL_NAMES = IDEAS.map((i) => i.name);
