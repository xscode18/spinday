import { NextResponse } from "next/server";
import { tooMany } from "@/lib/guard";
import { CURRENCY, DEMO, PACKS, PAYMENTS_LIVE, PLAN, STRIPE_TEST_MODE, TEST_PAYMENTS_OPEN, type PackId } from "@/lib/config";
import { isAdmin } from "@/lib/ranks";
import { addCredits, getSub, getViewer, getWallet, saveSub, subActive } from "@/lib/wallet";
import { stripe } from "@/lib/stripe";


// Shown above the Pay button on Stripe's page, so the buyer agrees before paying.
const FINAL_SALE = "All sales are final. Your spins are delivered right away, so you agree that any right to cancel or change your mind ends once they are delivered.";
const FINAL_SALE_PLAN = "Renews every month until you cancel (anytime, from your account menu). Payments are final: your plan starts right away, so you agree that any right to change your mind ends once it starts.";

export async function POST(req: Request) {
  const slow = await tooMany("checkout", 8);
  if (slow) return slow;
  const viewer = (await getViewer(true))!;
  const { pack, plan } = (await req.json().catch(() => ({}))) as { pack?: string; plan?: string };
  const monthly = plan === "monthly";
  const p = PACKS[pack as PackId];
  if (!monthly && !p) return NextResponse.json({ error: "pack" }, { status: 400 });
  // The plan follows the account, so it needs an email (Google or email link).
  if (monthly && viewer.guest) return NextResponse.json({ error: "signin" }, { status: 401 });
  // Stripe still on its test key: a pretend card would "pay", so only the site's approvers may check out.
  if (PAYMENTS_LIVE && STRIPE_TEST_MODE && !TEST_PAYMENTS_OPEN && !isAdmin(viewer)) {
    return NextResponse.json({ error: "payments_off" }, { status: 503 });
  }

  // Before Stripe is set up: hand it out for free so the flow can be tested.
  if (!PAYMENTS_LIVE || !stripe) {
    if (!DEMO && process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "payments_off" }, { status: 503 });
    }
    if (monthly) {
      await saveSub({ owner: viewer.owner, stripe_customer: null, stripe_subscription: `test_${crypto.randomUUID()}`, status: "active", current_period_end: new Date(Date.now() + 30 * 864e5).toISOString() });
    } else {
      await addCredits(`test_${crypto.randomUUID()}`, viewer.owner, p.spins, 0, CURRENCY);
    }
    return NextResponse.json({ test: true, wallet: await getWallet(viewer.owner) });
  }

  const origin = new URL(req.url).origin;
  if (monthly) {
    const existing = await getSub(viewer.owner);
    // Already on the plan: don't start (and bill) a second one.
    if (subActive(existing)) return NextResponse.json({ error: "already" }, { status: 409 });
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      client_reference_id: viewer.owner,
      ...(existing?.stripe_customer ? { customer: existing.stripe_customer } : { customer_email: viewer.email ?? undefined }),
      metadata: { owner: viewer.owner, plan: "monthly" },
      subscription_data: { metadata: { owner: viewer.owner } },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: PLAN.cents,
            recurring: { interval: PLAN.interval },
            product_data: { name: `SpinDay: ${PLAN.label}`, description: "Spin as much as you want. Cancel anytime." },
          },
        },
      ],
      custom_text: { submit: { message: FINAL_SALE_PLAN } },
      success_url: `${origin}/?paid={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?canceled=1`,
    });
    return NextResponse.json({ url: session.url });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: viewer.owner,
    customer_email: viewer.email ?? undefined,
    metadata: { owner: viewer.owner, spins: String(p.spins), pack: String(pack) },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: p.cents,
          product_data: { name: `SpinDay: ${p.label}`, description: "Extra spins. They never expire." },
        },
      },
    ],
    custom_text: { submit: { message: FINAL_SALE } },
    // No payment_method_types: Checkout then shows every method switched on in the Stripe
    // dashboard, including Apple Pay and Google Pay on devices that support them.
    success_url: `${origin}/?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?canceled=1`,
  });
  return NextResponse.json({ url: session.url });
}
