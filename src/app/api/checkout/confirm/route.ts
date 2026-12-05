import { NextResponse } from "next/server";
import { tooMany } from "@/lib/guard";
import { getViewer, getWallet } from "@/lib/wallet";
import { creditSession, stripe } from "@/lib/stripe";


// Called when the buyer comes back from Stripe, so spins show up straight away even
// if the webhook is a few seconds behind. Crediting is idempotent, so both can run.
export async function POST(req: Request) {
  const slow = await tooMany("confirm", 20);
  if (slow) return slow;
  const viewer = await getViewer();
  if (!viewer || !stripe) return NextResponse.json({ error: "signin" }, { status: 401 });
  const { session_id } = (await req.json().catch(() => ({}))) as { session_id?: string };
  if (typeof session_id !== "string" || !/^cs_[A-Za-z0-9_]{10,200}$/.test(session_id)) return NextResponse.json({ error: "session" }, { status: 400 });
  // A made-up or someone else's id gets the same plain answer either way.
  const session = await stripe.checkout.sessions.retrieve(session_id).catch(() => null);
  if (!session) return NextResponse.json({ error: "session" }, { status: 403 });
  const owner = session.metadata?.owner ?? session.client_reference_id;
  if (owner !== viewer.owner) return NextResponse.json({ error: "session" }, { status: 403 });
  await creditSession(session);
  const spins = Number(session.metadata?.spins) || 0;
  const monthly = session.mode === "subscription";
  return NextResponse.json({ paid: session.status === "complete" && (monthly || session.payment_status === "paid"), spins, monthly, wallet: await getWallet(viewer.owner) });
}
