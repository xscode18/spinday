import Link from "next/link";
import Footer from "@/components/Footer";
import { BUSINESS_LOCATION, BUSINESS_NAME, CONTACT_EMAIL, LEGAL_UPDATED, MIN_AGE } from "@/lib/site";

export const metadata = { title: "Terms · SpinDay" };

// Plain-language starter terms. They are not a lawyer's review: have them checked before you take real money.
export default function Terms() {
  return (
    <>
      <main className="in legal" id="main">
        <h1>Terms</h1>
        <p>Last updated: {LEGAL_UPDATED}. SpinDay is run by {BUSINESS_NAME}, {BUSINESS_LOCATION}. By using SpinDay you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.</p>

        <h2>Education only, not financial advice</h2>
        <p>SpinDay explains how common crypto trading and investing strategies work, with step-by-step guides and example charts. Everything on the site is general education. It is not financial, investment, legal or tax advice, and it is not a recommendation to buy, sell or hold anything.</p>
        <p>We don&apos;t know your finances or goals. SpinDay never tells you which crypto to buy or sell, when, or how much. We don&apos;t manage money, hold crypto, place trades or send trading signals, and SpinDay is not a registered dealer, adviser, broker or exchange in any country. If you want advice for your own situation, talk to a registered financial professional.</p>
        <p>The charts are drawings we made to show an idea. They are not real prices and not a real coin. No strategy works all the time, how something worked in the past says nothing certain about the future, and nothing on SpinDay is a promise or a forecast of profit.</p>

        <h2>Crypto is high risk</h2>
        <ul>
          <li>Crypto prices can rise or fall very fast. You can lose some or all of the money you put in.</li>
          <li>Most people who trade actively lose money over time, and day trading is where the most people lose. Fees make this worse.</li>
          <li>Never trade with money you can&apos;t afford to lose, and never with borrowed money. SpinDay does not cover leverage, margin or futures, which can lose money much faster.</li>
          <li>Crypto platforms can be hacked, freeze withdrawals or shut down, and crypto often has less legal protection than a bank account or regulated investments. Scams are common.</li>
          <li>Stop-loss orders limit losses but don&apos;t guarantee them: in a fast market they can fill at a worse price than you set.</li>
        </ul>

        <h2>Your responsibility</h2>
        <p>You decide whether to use anything you learn here, and you do it at your own risk. You&apos;re responsible for:</p>
        <ul>
          <li>Every trading and investing decision you make, and any money you lose. Our guides suggest practising with pretend money (paper trading) first.</li>
          <li>Choosing the platforms you use, checking that they are registered or allowed where you live, and following their rules and age limits.</li>
          <li>Following the laws where you live. In many countries, selling or swapping crypto is taxable and has to be reported.</li>
          <li>Keeping your accounts, passwords, recovery phrases and API keys safe. SpinDay will never ask for them, never ask you to send us crypto, and never offer to trade for you. Anyone who does, using our name, is a scammer.</li>
        </ul>
        <p>Guides link to other sites we don&apos;t own or control, such as charting tools. We aren&apos;t responsible for them, a link isn&apos;t an endorsement, and we aren&apos;t paid for those links.</p>

        <h2>Who can use SpinDay</h2>
        <p>You must be at least {MIN_AGE} years old, and the age of majority where you live, to use SpinDay. It is not meant for anyone younger, and we don&apos;t knowingly collect their information. SpinDay may not be used where this kind of content isn&apos;t allowed.</p>

        <h2 id="videos">Leaderboard and proof videos</h2>
        <p>Your leaderboard name must not pretend to be someone else or be offensive. Only post videos you made yourself. Don&apos;t show anyone else&apos;s private information (blur names, emails, account numbers and balances, and faces of people who didn&apos;t agree), and nothing hateful, sexual, violent, illegal or misleading. Videos are for showing that you practised a strategy, such as marking up a chart or a practice trade. Don&apos;t post profit claims, don&apos;t tell people to buy or sell a coin, and don&apos;t promote any coin, platform, signal group or paid service. Every video is reviewed before it goes public, and we may reject or remove any video or name, or reset ranks, at our discretion, including for fake likes or extra accounts.</p>
        <p>You keep ownership of your videos. By posting one you give SpinDay permission to show it on the site while it&apos;s up. Ask us anytime to take it down, or delete your account to remove all of them. Ranks and likes are just for fun: they have no cash value, they don&apos;t show that anyone made money, and a video on SpinDay is not advice from us.</p>

        <h2>Free and paid spins</h2>
        <p>You get one free spin a day, reset at midnight Toronto time. It&apos;s one per person: making extra accounts or using other tricks to get more free spins isn&apos;t allowed, and we may limit free spins per device or network.</p>
        <p>Extra spins are sold in packs, priced in US dollars. The price you see is the price you pay: there are no extra fees from us. Paid spins don&apos;t expire while SpinDay runs. All sales are final and we don&apos;t give refunds, except where the law requires it. Spins are delivered the moment you pay, so you agree that any right to change your mind ends on delivery. If you were charged twice or didn&apos;t get your spins, contact us and we&apos;ll fix it. Details are in the <Link href="/refunds">refund policy</Link>.</p>

        <h2>Unlimited monthly plan</h2>
        <p>The unlimited plan costs $10 USD a month and renews automatically each month until you cancel. You can cancel anytime from your account menu (Manage plan); you keep unlimited spins until the end of the month you&apos;ve paid for, and you won&apos;t be charged again. We don&apos;t give refunds for past payments or unused time, except where the law requires it (see the <Link href="/refunds">refund policy</Link>). Unlimited means normal personal use; automated or abusive spinning isn&apos;t allowed.</p>

        <h2>Using the site fairly</h2>
        <p>Don&apos;t try to break, overload or get around the site&apos;s limits, and don&apos;t copy the guides and charts to resell them. We may suspend accounts that do.</p>

        <h2>The site is provided as is</h2>
        <p>We work to keep the guides, steps and links accurate, but we can&apos;t promise they&apos;re complete, current or right for you, or that the site will always be available. To the extent the law allows, SpinDay isn&apos;t liable for any loss or damage from using the site or from any trade or investment you make, and our total liability to you is limited to what you paid us in the last 12 months.</p>

        <h2>Changes</h2>
        <p>We add, change and remove strategies every week, and we may update these terms. If we make a big change, we&apos;ll say so on the site. Using SpinDay after a change means you accept the new terms.</p>

        <h2>Law</h2>
        <p>These terms are governed by the laws of Ontario, Canada, except where the law where you live says otherwise.</p>

        <h2>Deleting your account</h2>
        <p>You can delete your account anytime from your account menu (Delete my account). This cancels any plan, removes your data as described in the <Link href="/privacy">privacy policy</Link>, and can&apos;t be undone. Unused spins are lost and aren&apos;t refunded.</p>

        <h2>Contact</h2>
        <p>{BUSINESS_NAME}, {BUSINESS_LOCATION}. Questions or problems with a payment: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </main>
      <Footer />
    </>
  );
}
