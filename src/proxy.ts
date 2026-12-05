import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ADMIN_EMAILS, ADMIN_PATH, DEMO_REFUSED } from "@/lib/config";

const READ_ONLY = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * True when a request that changes something (spin, buy, like, delete account…) was sent by a page on
 * another website. Browsers always say where such a request came from; ours only ever come from our own pages.
 */
function fromAnotherSite(request: NextRequest): boolean {
  if (READ_ONLY.has(request.method)) return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false; // not a browser (no cookies ride along), or an old same-site form
  const ours = new Set([request.nextUrl.host, request.headers.get("host"), request.headers.get("x-forwarded-host")]);
  try {
    return !ours.has(new URL(origin).host);
  } catch {
    return true;
  }
}

// Runs before every page and API request: blocks cross-site requests, guards the review page,
// and keeps the Supabase sign-in session fresh.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isApi = path.startsWith("/api/") || path.startsWith("/auth/");
  if (isApi && fromAnotherSite(request)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  // The live site never falls back to pretend sign-in and pretend payments if a key goes missing.
  if (isApi && DEMO_REFUSED) return NextResponse.json({ error: "Unavailable." }, { status: 503 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response; // demo mode

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();

  // The review page and its API don't exist as far as anyone but an approver can tell: a plain 404, no sign-in prompt.
  if (path === ADMIN_PATH || path.startsWith(`${ADMIN_PATH}/`) || path.startsWith("/api/admin")) {
    const email = data.user?.email?.toLowerCase();
    const proven = !!(data.user?.email_confirmed_at ?? data.user?.confirmed_at) && !data.user?.is_anonymous;
    if (!email || !proven || !ADMIN_EMAILS.includes(email)) {
      if (path.startsWith("/api/")) return NextResponse.json({ error: "Not found." }, { status: 404 });
      return NextResponse.rewrite(new URL("/_gone", request.url), { status: 404 });
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
