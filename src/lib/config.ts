import "server-only";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? "";
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";
export const CURRENCY = (process.env.STRIPE_CURRENCY ?? "usd").toLowerCase();
/** The free spin resets at midnight in this time zone (the same for everyone, so it can't be gamed). */
export const RESET_TZ = process.env.SPIN_RESET_TIMEZONE ?? "America/Toronto";

/**
 * Demo mode runs the whole site with fake sign-in and fake payments, kept in memory.
 * It turns on by itself when the Supabase keys are missing, so the site works before any accounts exist.
 * On the live site it is refused unless ALLOW_DEMO=1: if a key ever goes missing there, proxy.ts answers
 * every API call with "unavailable" instead of quietly switching to pretend sign-in (see DEMO_REFUSED).
 */
export const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY;
export const DEMO_REFUSED = DEMO && process.env.VERCEL_ENV === "production" && process.env.ALLOW_DEMO !== "1";
export const PAYMENTS_LIVE = !DEMO && !!STRIPE_SECRET_KEY;
/**
 * Stripe is still on its test (sandbox) key, where the card 4242 4242 4242 4242 "pays" for anything.
 * While that is true only the people in ADMIN_EMAILS can check out, so nobody else can collect spins
 * with a pretend card. It lifts by itself the moment the live key goes in. ALLOW_TEST_PAYMENTS=1 opens it to everyone.
 */
export const STRIPE_TEST_MODE = /^(sk|rk)_test_/.test(STRIPE_SECRET_KEY);
export const TEST_PAYMENTS_OPEN = process.env.ALLOW_TEST_PAYMENTS === "1";

export const PACKS = {
  "1": { spins: 1, cents: 100, label: "1 spin" },
  "5": { spins: 5, cents: 400, label: "5 spins" },
  "12": { spins: 12, cents: 900, label: "12 spins" },
} as const;
export type PackId = keyof typeof PACKS;

/** Monthly plan: unlimited spins while it's active. */
export const PLAN = { cents: 1000, label: "Unlimited spins", interval: "month" } as const;

/** Today's date (YYYY-MM-DD) in the reset time zone. */
export function today(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: RESET_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Free spins a day for browsers without an account, per network (home Wi-Fi, phone data…). */
export const GUEST_SPINS_PER_NETWORK = Math.max(1, Number(process.env.GUEST_SPINS_PER_NETWORK ?? 1) || 1);
/** Salt for hashing network addresses (falls back to the service key so nothing extra must be set). */
export const IP_SALT = process.env.SPIN_IP_SALT || SUPABASE_SERVICE_ROLE_KEY || "spinday-demo";

/** Emails (comma separated) allowed to approve proof videos (see ADMIN_PATH). In preview mode, empty means everyone. */
export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/**
 * Test sites only: spin as often as you like, with nothing spent or recorded.
 * Needs FREE_TEST_SPINS=1 and is ignored on the production deployment no matter what is set.
 */
export const TEST_SPINS = process.env.FREE_TEST_SPINS === "1" && process.env.VERCEL_ENV !== "production";
/** What the wallet looks like on a test site. */
export const TEST_WALLET = { freeLeft: false, credits: 0, unlimited: true } as const;

/**
 * Seasonal look. "xmas" puts the St. Moritz photo behind the top of the home page with a Merry Christmas line.
 * To switch it off after the holidays: set this to null, or set HOLIDAY_THEME=off in Vercel and redeploy.
 * Photo credit and licence: see CREDITS.md.
 */
export const HOLIDAY: "xmas" | null = process.env.HOLIDAY_THEME === "off" ? null : "xmas";

/**
 * Where the video review page lives. Deliberately not "/admin". The path is only a second layer: proxy.ts
 * answers 404 here, and on every /api/admin route, for anyone whose sign-in email isn't in ADMIN_EMAILS.
 * If you change it, rename the folder src/app/desk-k7m2x9 to match.
 */
export const ADMIN_PATH = "/desk-k7m2x9";
