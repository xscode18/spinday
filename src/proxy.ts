import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ADMIN_EMAILS, ADMIN_PATH } from "@/lib/config";

// Keeps the Supabase sign-in session fresh on every page/API request.
export async function proxy(request: NextRequest) {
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
  const path = request.nextUrl.pathname;
  if (path === ADMIN_PATH || path.startsWith(`${ADMIN_PATH}/`) || path.startsWith("/api/admin")) {
    const email = data.user?.email?.toLowerCase();
    if (!email || !ADMIN_EMAILS.includes(email)) {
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
