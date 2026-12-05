import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { tooMany } from "@/lib/guard";
import { mergeGuestInto } from "@/lib/wallet";

/**
 * Where to go after signing in. Only a path on this site is accepted: anything a browser would read as
 * another website ("//evil.com", "/\\evil.com", "https://evil.com") falls back to the home page.
 */
function samePagePath(next: string | null, origin: string): string {
  if (!next || !next.startsWith("/") || /[\\\u0000-\u001f]/.test(next)) return "/";
  try {
    const to = new URL(next, origin);
    return to.origin === origin ? to.pathname + to.search : "/";
  } catch {
    return "/";
  }
}

// Google and the email link both come back here with a one-time code.
export async function GET(req: Request) {
  const slow = await tooMany("signin", 20);
  if (slow) return slow;
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const safeNext = samePagePath(url.searchParams.get("next"), url.origin);
  if (code) {
    const supabase = await supabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      // Anything this browser did before signing in (free spin, streak, bought spins) moves to the account.
      await mergeGuestInto(`u:${data.user.id}`).catch(() => {});
      return NextResponse.redirect(new URL(safeNext + (safeNext.includes("?") ? "&" : "?") + "signin=ok", url.origin));
    }
  }
  return NextResponse.redirect(new URL("/?signin=failed", url.origin));
}
