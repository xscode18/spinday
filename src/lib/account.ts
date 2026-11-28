import "server-only";
import { DEMO } from "@/lib/config";
import { BUCKET } from "@/lib/ranks";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getSub } from "@/lib/wallet";

/**
 * Permanently deletes a signed-in account: cancels the plan, then removes videos, likes, leaderboard name,
 * spins, wallet and the sign-in itself. Purchase records stay (tax and accounting), keyed only by the old account id.
 */
export async function deleteAccount(owner: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (DEMO || !owner.startsWith("u:")) return { ok: true };
  const userId = owner.slice(2);
  const db = supabaseAdmin();

  // Stop billing first: if this fails, nothing is deleted and they can try again.
  const sub = await getSub(owner);
  if (stripe && sub?.stripe_subscription && !["canceled", "incomplete_expired"].includes(sub.status)) {
    try {
      await stripe.subscriptions.cancel(sub.stripe_subscription);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "resource_missing") return { ok: false, error: "We couldn't cancel your plan, so nothing was deleted. Try again in a minute." };
    }
  }

  const { data: vids } = await db.from("videos").select("path").eq("owner", owner);
  const paths = (vids ?? []).map((v) => v.path).filter(Boolean);
  if (paths.length) await db.storage.from(BUCKET).remove(paths);

  for (const table of ["video_likes", "videos", "profiles", "spins", "wallets", "subscriptions"]) {
    const { error } = await db.from(table).delete().eq("owner", owner);
    if (error) return { ok: false, error: "Something went wrong part-way. Try again, or email us and we'll finish it." };
  }
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error && error.status !== 404) return { ok: false, error: "Your data was removed but the sign-in couldn't be deleted. Email us and we'll finish it." };
  return { ok: true };
}
