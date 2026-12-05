import Link from "next/link";
import { BUSINESS_LOCATION, BUSINESS_NAME, CONTACT_EMAIL } from "@/lib/site";

export default function Footer({ note, credit }: { note?: string; credit?: React.ReactNode }) {
  return (
    <footer className={credit ? "wx" : undefined}>
      <div className="in">
        <nav aria-label="Footer">
          <Link href="/">Spin</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/refunds">Refunds</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
        </nav>
        {note ?? "Learning only. Not financial advice."}
        <p className="fine">
          SpinDay explains how crypto trading strategies work, for education only. It is not financial, investment, legal or tax advice,
          and it never tells you what to buy or sell. Charts are illustrations, not real prices. Crypto is very risky: most people who trade
          lose money and you can lose everything you put in. Never trade money you can&apos;t afford to lose. For adults 18 and over.
          You&apos;re responsible for your own decisions and for the laws and tax rules where you live.
        </p>
        <p className="fine">
          SpinDay is run by {BUSINESS_NAME}, {BUSINESS_LOCATION}. Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          Prices are in US dollars. All sales are final (<Link href="/refunds">refund policy</Link>).
        </p>
        {credit && <p className="fine">{credit}</p>}
      </div>
    </footer>
  );
}
