import { NextResponse } from "next/server";
import { forgetOldNetworks, getViewer, history, spendSpin } from "@/lib/wallet";
import { landed, parseFilters, pick } from "@/lib/spin";
import { TEST_SPINS, TEST_WALLET } from "@/lib/config";

// The server picks the idea and spends the spin. The free spin is tied to the account (or, without
// an account, to this browser's cookie AND its network), so reloading, clearing storage or a private
// window doesn't give another one.
export async function POST(req: Request) {
  const viewer = (await getViewer(true))!;
  const filters = parseFilters(await req.json().catch(() => ({})));
  const before = await history(viewer.owner);
  const idea = pick(filters, before.last);
  if (!idea) return NextResponse.json({ error: "nomatch" }, { status: 409 });
  // Test sites: hand back an idea without spending or recording anything.
  if (TEST_SPINS) return NextResponse.json({ idea: landed(idea), kind: "test", wallet: TEST_WALLET, streak: before.streak });

  const result = await spendSpin(viewer, idea.id, filters);
  if (result.kind === "ip_limit") return NextResponse.json({ error: "network", wallet: result.wallet }, { status: 402 });
  if (result.kind === "none") return NextResponse.json({ error: "nospins", wallet: result.wallet }, { status: 402 });
  if (Math.random() < 0.05) await forgetOldNetworks().catch(() => {});
  const after = await history(viewer.owner);
  return NextResponse.json({ idea: landed(idea), kind: result.kind, wallet: result.wallet, streak: after.streak });
}
