import "server-only";
import { cookies, headers } from "next/headers";
import { DEMO, GUEST_SPINS_PER_NETWORK, IP_SALT, RESET_TZ, today } from "@/lib/config";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase/server";

/**
 * Who is spinning. Everyone gets one: people signed in with Google or email are "u:<account id>",
 * everyone else is "g:<random id>" kept in a long-lived cookie on their browser.
 */
export interface Viewer {
  owner: string;
  guest: boolean;
  email: string | null;
  /** The email was proven (clicked link or Google). Admin rights need this. */
  verified: boolean;
}
export interface Wallet {
  freeLeft: boolean;
  credits: number;
  /** On the monthly plan: spins don't use anything up. */
  unlimited: boolean;
}
export interface Sub {
  owner: string;
  stripe_customer: string | null;
  stripe_subscription: string | null;
  status: string;
  current_period_end: string | null;
}
export type SpinKind = "free" | "paid" | "sub" | "none" | "ip_limit";
export type SpinResult = { kind: SpinKind; wallet: Wallet };

export const GUEST_COOKIE = "spinday_guest";
const DEMO_COOKIE = "spinday_demo_user";
const YEAR = 60 * 60 * 24 * 365;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// ---------- Demo backend (before Supabase is connected): kept in server memory ----------
type DemoRow = { free_spin_date: string | null; credits: number; days: string[]; last?: { idea: string; at: string }; seen?: string[] };
type DemoState = { wallets: Map<string, DemoRow>; purchases: Set<string>; ips: Map<string, number>; subs: Map<string, Sub> };
const g = globalThis as unknown as { __spinDemo3?: DemoState };
const demo = (g.__spinDemo3 ??= { wallets: new Map(), purchases: new Set(), ips: new Map(), subs: new Map() });
function demoRow(owner: string): DemoRow {
  let r = demo.wallets.get(owner);
  if (!r) demo.wallets.set(owner, (r = { free_spin_date: null, credits: 0, days: [] }));
  return r;
}

// ---------- identity ----------
async function signedIn(): Promise<{ id: string; email: string | null; verified: boolean } | null> {
  if (DEMO) {
    const id = (await cookies()).get(DEMO_COOKIE)?.value;
    return id ? { id, email: decodeURIComponent(id.split(":")[1] ?? "") || null, verified: true } : null;
  }
  const { data } = await (await supabaseServer()).auth.getUser();
  const u = data.user;
  // An account only counts with a real email behind it. "Anonymous" Supabase users (if that setting were
  // ever switched on) could be made endlessly for endless free spins, so they are treated as not signed in.
  if (!u || u.is_anonymous || !u.email) return null;
  return { id: u.id, email: u.email, verified: !!(u.email_confirmed_at ?? u.confirmed_at) };
}

/**
 * The current visitor. With create=true a guest id is made (and saved in a cookie) if there isn't one;
 * only route handlers may pass create=true, because they are allowed to set cookies.
 */
export async function getViewer(create = false): Promise<Viewer | null> {
  const user = await signedIn();
  if (user) return { owner: `u:${user.id}`, guest: false, email: user.email, verified: user.verified };
  const jar = await cookies();
  let id = jar.get(GUEST_COOKIE)?.value;
  if (!id || !UUID.test(id)) {
    if (!create) return null;
    id = crypto.randomUUID();
    jar.set(GUEST_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: YEAR });
  }
  return { owner: `g:${id}`, guest: true, email: null, verified: false };
}

/**
 * One home or phone connection. IPv4: the address. IPv6: the first half (/64), because a single
 * connection owns the whole second half and could otherwise change address for a fresh free spin.
 */
export function networkOf(ip: string): string {
  let a = ip.trim().toLowerCase().replace(/^\[|\]$/g, "").split("%")[0];
  if (a.startsWith("::ffff:") && a.includes(".")) a = a.slice(7);
  if (!a.includes(":")) return a;
  const [head, tail = ""] = a.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = a.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}

/** Salted hash of the visitor's network address, so it can be counted without being stored. */
export async function networkHash(): Promise<string> {
  const h = await headers();
  // On Vercel these headers are set by Vercel itself from the real connection; a visitor can't fake them.
  const raw = h.get("x-vercel-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "local";
  const ip = networkOf(raw);
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${IP_SALT}|${ip}`));
  return Buffer.from(bytes).toString("base64url");
}

export async function demoSignIn(email: string) {
  (await cookies()).set(DEMO_COOKIE, `demo:${encodeURIComponent(email)}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
export async function demoSignOut() {
  (await cookies()).delete(DEMO_COOKIE);
}

// ---------- monthly plan ----------
export async function getSub(owner: string): Promise<Sub | null> {
  if (DEMO) return demo.subs.get(owner) ?? null;
  const { data } = await supabaseAdmin().from("subscriptions").select("*").eq("owner", owner).maybeSingle();
  return (data as Sub | null) ?? null;
}

/** Active, trialing or briefly past due (Stripe is retrying the card) and not past the paid period. */
export function subActive(s: Sub | null): boolean {
  if (!s || !["active", "trialing", "past_due"].includes(s.status)) return false;
  return !s.current_period_end || new Date(s.current_period_end).getTime() > Date.now() - 3 * 864e5;
}

export async function saveSub(s: Sub) {
  if (DEMO) { demo.subs.set(s.owner, s); return; }
  const { error } = await supabaseAdmin().from("subscriptions").upsert({ ...s, updated_at: new Date().toISOString() }, { onConflict: "owner" });
  if (error) throw error;
}

// ---------- wallet ----------
export async function getWallet(owner: string): Promise<Wallet> {
  const t = today();
  const unlimited = subActive(await getSub(owner));
  if (DEMO) {
    const r = demoRow(owner);
    return { freeLeft: r.free_spin_date !== t, credits: r.credits, unlimited };
  }
  const { data } = await supabaseAdmin().from("wallets").select("free_spin_date, credits").eq("owner", owner).maybeSingle();
  return { freeLeft: !data || data.free_spin_date !== t, credits: data?.credits ?? 0, unlimited };
}

/** Days in a row (ending today or yesterday) with at least one spin. */
function streakFrom(days: string[]): number {
  const set = new Set(days);
  const d = new Date(`${today()}T12:00:00Z`);
  if (!set.has(today())) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}

/** Today's most recent idea (so the plan survives a reload) and the current streak. */
export async function history(owner: string): Promise<{ last: string | null; streak: number }> {
  const t = today();
  if (DEMO) {
    const r = demoRow(owner);
    return { last: r.last && r.last.at === t ? r.last.idea : null, streak: streakFrom(r.days) };
  }
  const { data } = await supabaseAdmin()
    .from("spins")
    .select("idea_id, spin_day")
    .eq("owner", owner)
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];
  return { last: rows[0]?.spin_day === t ? rows[0].idea_id : null, streak: streakFrom(rows.map((r) => r.spin_day)) };
}

/** Every idea this person has landed on, oldest first, so a spin never repeats one until they have seen them all. */
export async function seenIdeas(owner: string): Promise<string[]> {
  if (DEMO) return [...(demoRow(owner).seen ?? [])];
  const { data } = await supabaseAdmin()
    .from("spins")
    .select("idea_id")
    .eq("owner", owner)
    .order("created_at", { ascending: false })
    .limit(500);
  return (data ?? []).map((r) => r.idea_id as string).reverse();
}

/** Accounts aren't limited per network, but their free spin is still counted on it (see spendSpin). */
const NO_LIMIT = 1_000_000;

/**
 * Atomically spends today's free spin (guests: if their network still has one today), or one paid spin.
 * An account's free spin also counts on its network, so signing out afterwards doesn't unlock a
 * second free spin as a "new" guest on the same Wi-Fi.
 */
export async function spendSpin(v: Viewer, ideaId: string, filters: unknown): Promise<SpinResult> {
  const t = today();
  // Monthly plan: record the spin and touch nothing else.
  if (!v.guest && subActive(await getSub(v.owner))) {
    if (DEMO) {
      const r = demoRow(v.owner);
      r.last = { idea: ideaId, at: t }; r.days.push(t); (r.seen ??= []).push(ideaId);
    } else {
      const { error } = await supabaseAdmin().from("spins").insert({ owner: v.owner, idea_id: ideaId, paid: true, spin_day: t, filters });
      if (error) throw error;
    }
    return { kind: "sub", wallet: await getWallet(v.owner) };
  }
  const ip = await networkHash();
  const ipLimit = v.guest ? GUEST_SPINS_PER_NETWORK : NO_LIMIT;
  if (DEMO) {
    const r = demoRow(v.owner);
    let kind: SpinKind = "none";
    if (r.free_spin_date !== t) {
      const key = `${t}|${ip}`;
      const used = demo.ips.get(key) ?? 0;
      if (used < ipLimit) {
        demo.ips.set(key, used + 1);
        r.free_spin_date = t;
        kind = "free";
      } else kind = "ip_limit";
    }
    if (kind !== "free" && r.credits > 0) { r.credits--; kind = "paid"; }
    if (kind === "free" || kind === "paid") { r.last = { idea: ideaId, at: t }; r.days.push(t); (r.seen ??= []).push(ideaId); }
    return { kind, wallet: { freeLeft: r.free_spin_date !== t, credits: r.credits, unlimited: false } };
  }
  const { data, error } = await supabaseAdmin().rpc("use_spin", {
    p_owner: v.owner, p_today: t, p_idea: ideaId, p_filters: filters, p_ip_hash: ip, p_ip_limit: ipLimit,
  });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  const freeLeft = row.kind === "ip_limit" ? false : row.free_spin_date !== t;
  return { kind: row.kind, wallet: { freeLeft, credits: row.credits, unlimited: false } };
}

/** Data minimisation: scrambled network addresses are only needed for the day they were used. */
export async function forgetOldNetworks() {
  if (DEMO) return;
  const d = new Date(`${today()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 2);
  await supabaseAdmin().from("guest_ip_days").delete().lt("day", d.toISOString().slice(0, 10));
}

/** Credits a purchase once per checkout session. */
export async function addCredits(sessionId: string, owner: string, spins: number, amount: number | null, currency: string | null) {
  if (DEMO) {
    if (demo.purchases.has(sessionId)) return false;
    demo.purchases.add(sessionId);
    demoRow(owner).credits += spins;
    return true;
  }
  const { data, error } = await supabaseAdmin().rpc("add_credits", {
    p_session: sessionId, p_owner: owner, p_spins: spins, p_amount: amount, p_currency: currency,
  });
  if (error) throw error;
  return data === true;
}

/** Moves a guest's spins, streak and purchases onto the account they just signed in to. */
export async function mergeGuestInto(userOwner: string) {
  const jar = await cookies();
  const id = jar.get(GUEST_COOKIE)?.value;
  if (!id || !UUID.test(id)) return;
  const from = `g:${id}`;
  if (DEMO) {
    const f = demo.wallets.get(from);
    if (f) {
      const to = demoRow(userOwner);
      to.credits += f.credits;
      if (!to.free_spin_date || (f.free_spin_date && f.free_spin_date > to.free_spin_date)) to.free_spin_date = f.free_spin_date;
      to.days.push(...f.days);
      if (f.last && (!to.last || f.last.at >= to.last.at)) to.last = f.last;
      demo.wallets.delete(from);
    }
  } else {
    const { error } = await supabaseAdmin().rpc("merge_owner", { p_from: from, p_to: userOwner });
    if (error) throw error;
  }
  jar.delete(GUEST_COOKIE);
}

/** Demo mode only: every owner's spin days, for the leaderboards. */
export function demoSpinDays(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  demo.wallets.forEach((r, owner) => out.set(owner, r.days));
  return out;
}

export { RESET_TZ };
