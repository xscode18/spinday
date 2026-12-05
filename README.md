# SpinDay

Spin once a day for a real way to make money today. Next.js (App Router) + Supabase (sign-in and database) + Stripe (paid spins), hosted on Vercel.

## Run it on your computer

```bash
npm install
npm run dev        # http://localhost:3000
```

With no keys in `.env.local` the site runs in **preview mode**: sign-in and payments are pretend and kept in memory, so you can click through everything.

## How the rules are enforced

- No account needed to spin. A browser without an account gets a random id in a long-lived cookie, and its free spin is checked on the server against **that id and its network** (a salted hash of the IP address). Reloading, a private window or clearing cookies on the same Wi-Fi doesn't give another free spin. `GUEST_SPINS_PER_NETWORK` (default 1) sets how many free guest spins a network gets per day.
- Email (magic link) or Google is optional. Signing in moves the browser's spins, streak and purchases onto the account (`merge_owner`) and gives that person their own daily free spin even on a shared network.
- The server picks the idea and spends the spin (`src/app/api/spin/route.ts` → `use_spin` in `supabase/migrations/0002_guest_spins.sql`).
- Paid spins are added only by Stripe: the webhook (`/api/stripe/webhook`) and the return page both call `add_credits`, which credits each checkout session exactly once.
- Unlimited plan ($10 USD/month): Checkout in subscription mode; `customer.subscription.*` webhooks keep the `subscriptions` table (`0003_subscriptions.sql`) current on renewal, failed payment and cancel. While active, spins skip the free/paid counter. Signed-in users only; "Manage plan" opens Stripe's customer portal (`/api/portal`).
- Prices are set in code (`PACKS`, `PLAN` in `src/lib/config.ts`) and sent to Stripe at checkout, so no products need to be created in Stripe.
- The free spin resets at midnight in `SPIN_RESET_TIMEZONE` (default Toronto time) for everyone.

## Security

- **Database**: every table has row-level security with no policies and no grants for the browser roles; only the server (service-role key, `server-only` modules) reads or writes. `supabase/migrations/0005_lockdown.sql` re-asserts this and prints a report.
- **Requests**: `src/proxy.ts` rejects state-changing API calls that come from another site, answers 404 on the review page and `/api/admin/*` for anyone who isn't a verified `ADMIN_EMAILS` address, and refuses demo mode on the live deployment.
- **Rate limits**: every route calls `tooMany` (`src/lib/guard.ts`): an in-memory counter plus a shared one in Postgres (`rate_hit`).
- **Free spin**: counted per account, per guest cookie and per network (IPv6 by /64). An account's free spin also counts on its network, so signing out doesn't unlock a second one.
- **Payments**: prices and spin counts are set on the server; credits come only from a signed Stripe webhook or a session Stripe confirms as paid, once per session. While `STRIPE_SECRET_KEY` is a test key, only `ADMIN_EMAILS` can check out (test cards would otherwise be free spins).
- **Headers**: CSP, HSTS, no framing, nosniff, referrer and permissions policies in `next.config.ts`.
- **Test sites**: `FREE_TEST_SPINS` is ignored on production; preview deployments must sit behind Vercel Authentication.

## Ranks and leaderboard

`/leaderboard` has three tabs: **Videos uploaded** (default), **Spins** and **Streaks**.

- Signed-in users pick a public leaderboard name (never their email), then post a proof video of doing an idea. The browser uploads the file straight to a private Supabase Storage bucket (`proofs`, 50 MB max) with a one-time link from `/api/videos`, so big files never pass through Vercel.
- Nothing is public until someone in `ADMIN_EMAILS` approves it at `/admin`. Rejected files are deleted. Approved videos are played through short-lived signed links.
- Rank (Rookie → Legend) comes from video points: 100 per approved video, 10 per like from another account (`SCORE` and `TIERS` in `src/lib/tiers.ts`). Max 3 uploads a day; you can't like your own video.
- Spins board counts days with a spin (extra spins the same day don't count, so buying spins doesn't buy rank). Streaks board shows current and best streak.
- Tables and board functions: `supabase/migrations/0004_ranks.sql`. Server logic: `src/lib/ranks.ts`. In preview mode a few made-up players fill the boards.

## Ideas

All 30 ideas can be done fully online from anywhere (no weather, location or in-person work). Each has a type (design, video, writing or helping) that the Type filter uses. Ideas live in `src/lib/ideas.ts`, full plans in `src/lib/guides.ts`.

The disclaimer is in the footer on every page and under every plan. `/terms` and `/privacy` are plain-language starters, not a lawyer's review.

## Where things live

| What | File |
| --- | --- |
| The 30 ideas | `src/lib/ideas.ts` |
| Full step-by-step plan for every idea | `src/lib/guides.ts` |
| Filter and pick logic | `src/lib/spin.ts` |
| The page (reel, plan, packs, sign-in) | `src/components/SpinApp.tsx` |
| The 9:16 clip recorder | `src/components/clip.ts` |
| Database tables and functions | `supabase/migrations/0001_init.sql` |
| Spin packs and prices | `src/lib/config.ts` (`PACKS`) and `PACKS` in `SpinApp.tsx` |

To add an idea, add it to `IDEAS` in `src/lib/ideas.ts` and its plan to `GUIDES` in `src/lib/guides.ts` under the same id.

Apple Pay and Google Pay: Stripe Checkout shows them automatically on supported devices when they're switched on in Stripe → Settings → Payment methods. No code change needed.

## Going live

See **GO-LIVE.md** for the step-by-step account setup (Supabase, Google, Stripe, Vercel, domain).
