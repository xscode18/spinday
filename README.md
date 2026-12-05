# SpinDay

Spin once a day for a crypto trading strategy, explained step by step with example charts. Education only, not financial advice. Next.js (App Router) + Supabase (sign-in and database) + Stripe (paid spins), hosted on Vercel.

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

## Ranks and leaderboard

`/leaderboard` has three tabs: **Videos uploaded** (default), **Spins** and **Streaks**.

- Signed-in users pick a public leaderboard name (never their email), then post a proof video of practising a strategy. The browser uploads the file straight to a private Supabase Storage bucket (`proofs`, 50 MB max) with a one-time link from `/api/videos`, so big files never pass through Vercel.
- Nothing is public until someone in `ADMIN_EMAILS` approves it at `/admin`. Rejected files are deleted. Approved videos are played through short-lived signed links.
- Rank (Rookie → Legend) comes from video points: 100 per approved video, 10 per like from another account (`SCORE` and `TIERS` in `src/lib/tiers.ts`). Max 3 uploads a day; you can't like your own video.
- Spins board counts days with a spin (extra spins the same day don't count, so buying spins doesn't buy rank). Streaks board shows current and best streak.
- Tables and board functions: `supabase/migrations/0004_ranks.sql`. Server logic: `src/lib/ranks.ts`. In preview mode a few made-up players fill the boards.

## Strategies

SpinDay lands on one of 26 crypto trading and investing strategies (spot only: no leverage, margin or futures). Each has a full guide: picture examples, how to get started, how to use it, what to look for, tips and mistakes. Strategies live in `src/lib/ideas.ts`, guides and chart specs in `src/lib/guides.ts`.

Rules for the content: teach how a strategy works, never say what to buy, when or how much, never show or hint at returns, always point to practice (paper) trading and a stop-loss first. The site is 18+ (`MIN_AGE` in `src/lib/site.ts`).

The example charts are drawings, not real price data: `src/lib/chart.ts` builds a made-up price series from a few waypoints and works out the averages, bands, RSI and MACD from it, and `src/components/StrategyChart.tsx` draws it as an SVG with an "Illustration, not real prices" label.

The disclaimer is in the footer on every page and under every guide. `/terms` and `/privacy` are plain-language starters, not a lawyer's review.

## Where things live

| What | File |
| --- | --- |
| The strategies | `src/lib/ideas.ts` |
| Full guide and example charts for every strategy | `src/lib/guides.ts` |
| Chart maths and drawing | `src/lib/chart.ts`, `src/components/StrategyChart.tsx` |
| Filter and pick logic | `src/lib/spin.ts` |
| The page (reel, plan, packs, sign-in) | `src/components/SpinApp.tsx` |
| The 9:16 clip recorder | `src/components/clip.ts` |
| Database tables and functions | `supabase/migrations/0001_init.sql` |
| Spin packs and prices | `src/lib/config.ts` (`PACKS`) and `PACKS` in `SpinApp.tsx` |

To add a strategy, add a row in `src/lib/ideas.ts` and its guide to `GUIDES` in `src/lib/guides.ts` under the same id. Every strategy must have a guide.

Apple Pay and Google Pay: Stripe Checkout shows them automatically on supported devices when they're switched on in Stripe → Settings → Payment methods. No code change needed.

## Going live

See **GO-LIVE.md** for the step-by-step account setup (Supabase, Google, Stripe, Vercel, domain).
