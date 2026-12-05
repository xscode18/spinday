import Link from "next/link";
import Footer from "@/components/Footer";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/site";

export const metadata = { title: "Refund policy · SpinDay" };

// Plain-language starter policy. Not a lawyer's review.
export default function Refunds() {
  return (
    <>
      <main className="in legal" id="main">
        <h1>Refund policy</h1>
        <p>Last updated: {LEGAL_UPDATED}.</p>

        <h2>All sales are final</h2>
        <p>Spins and the unlimited monthly plan are digital and are delivered the moment you pay. Because of that, all sales are final and we don&apos;t give refunds, including for unused spins, for unused time on the monthly plan, or because a strategy didn&apos;t work for you or you lost money trading.</p>

        <h2>Delivered right away</h2>
        <p>When you pay, you ask us to deliver your spins or start your plan immediately. Where the law gives you a period to change your mind about an online purchase (for example the 14-day withdrawal right in the EU and UK), you agree that this right ends once the digital content has been delivered.</p>

        <h2>The monthly plan</h2>
        <p>The plan renews every month until you cancel. You can cancel anytime in a few clicks: open your account menu and choose <b>Manage plan</b>. You keep unlimited spins until the end of the month you paid for and you aren&apos;t charged again. Cancelling stops future payments; it doesn&apos;t refund past ones.</p>

        <h2>If something went wrong</h2>
        <p>If you were charged twice, or you paid and your spins never showed up, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the email on your receipt. We&apos;ll add the missing spins or correct the charge.</p>

        <h2>Your legal rights</h2>
        <p>This policy applies except where the law requires otherwise. Nothing here takes away rights you have under the consumer law where you live that can&apos;t be waived.</p>

        <p>See also the <Link href="/terms">Terms</Link>.</p>
      </main>
      <Footer />
    </>
  );
}
