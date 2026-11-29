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
        {note ?? "Earnings shown are rough ranges, not promises."}
        <p className="fine">
          SpinDay shares ideas for general information only. There&apos;s no guarantee you&apos;ll earn anything, and results vary.
          Nothing here is financial, legal or tax advice. You&apos;re responsible for following each platform&apos;s rules and age limits
          and the laws and tax rules where you live.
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
