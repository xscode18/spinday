import { cookies } from "next/headers";
import { tooMany } from "@/lib/guard";
import { NextResponse } from "next/server";
import { forgetOldNetworks, getViewer, history, seenIdeas, spendSpin } from "@/lib/wallet";
import { landed, parseFilters, pick } from "@/lib/spin";
import { TEST_SPINS, TEST_WALLET } from "@/lib/config";

/** Test sites record nothing, so what this browser has landed on is remembered in a cookie instead. */
const TEST_SEEN = "spinday_test_seen";

// The server picks the idea and spends the spin. The free spin is tied to the account (or, without
// an account, to this browser's cookie AND its network), so reloading, clearing storage or a private
// window doesn't give another one. The pick skips every idea this person has already landed on.
export async function POST(req: Request) {
  const slow = await tooMany("spin", 20);
  if (slow) return slow;
  const viewer = (await getViewer(true))!;
  const filters = parseFilters(await req.json().catch(() => ({})));
  const before = await history(viewer.owner);
  const jar = TEST_SPINS ? await cookies() : null;
  const seen = jar ? (jar.get(TEST_SEEN)?.value ?? "").split(".").filter(Boolean) : await seenIdeas(viewer.owner);
  const picked = pick(filters, seen);
  if (!picked) return NextResponse.json({ error: "nomatch" }, { status: 409 });
  const { idea, cycled } = picked;
  // Test sites: hand back an idea without spending or recording anything.
  if (jar) {
    jar.set(TEST_SEEN, [...seen, idea.id].slice(-200).join("."), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return NextResponse.json({ idea: landed(idea), kind: "test", cycled, wallet: TEST_WALLET, streak: before.streak });
  }

  const result = await spendSpin(viewer, idea.id, filters);
  if (result.kind === "ip_limit") return NextResponse.json({ error: "network", wallet: result.wallet }, { status: 402 });
  if (result.kind === "none") return NextResponse.json({ error: "nospins", wallet: result.wallet }, { status: 402 });
  if (Math.random() < 0.05) await forgetOldNetworks().catch(() => {});
  const after = await history(viewer.owner);
  return NextResponse.json({ idea: landed(idea), kind: result.kind, cycled, wallet: result.wallet, streak: after.streak });
}
