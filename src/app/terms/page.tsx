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

        <h2>Ideas only, no guarantees</h2>
        <p>SpinDay gives you ideas and step-by-step plans for ways people make money online. They are general information and inspiration only. They are not financial, investment, legal, tax or career advice, and they aren&apos;t a job offer or a business opportunity.</p>
        <p>Earnings shown are rough first-try ranges, not promises or typical results. Many people make less, and some make nothing. How it goes for you depends on your skills, effort, time, where you live and things outside anyone&apos;s control. Talk to a qualified professional before making money decisions.</p>

        <h2>Your responsibility</h2>
        <p>You decide whether to try an idea, and you do it at your own risk. You&apos;re responsible for:</p>
        <ul>
          <li>Following the rules of every site or app you use (for example Etsy, Gumroad, Amazon KDP, Shopify, Stripe, TikTok or YouTube), including their minimum age. Many of them require you to be 18 or older.</li>
          <li>Following the laws where you live, including reporting income and paying any taxes.</li>
          <li>Only using work, music, images and content you have the right to use, and being honest with your customers, buyers and audience (for example, always labelling affiliate links and sponsored posts).</li>
          <li>Any money you spend to set up or run an idea, such as ads, domains, tools, platform fees or product costs. Many new online businesses earn nothing or lose money, especially at first. Only spend what you can afford to lose.</li>
          <li>Keeping your accounts, passwords and payment details safe. Be wary of anyone selling a &quot;done-for-you&quot; business or promising guaranteed income.</li>
        </ul>
        <p>Plans link to other sites we don&apos;t own or control. We aren&apos;t responsible for them, and a link isn&apos;t an endorsement.</p>

        <h2>Who can use SpinDay</h2>
        <p>You must be at least {MIN_AGE} years old to use SpinDay. SpinDay is not meant for children under {MIN_AGE}, and we don&apos;t knowingly collect their information.</p>
        <p>If you&apos;re under 18, or under the age of majority where you live, you may only use SpinDay, buy spins or a plan, or post a video with a parent or guardian&apos;s permission, and they agree to these terms for you. Get their help with any idea that involves money, contracts or strangers online.</p>

        <h2 id="videos">Leaderboard and proof videos</h2>
        <p>Your leaderboard name must not pretend to be someone else or be offensive. Only post videos you made yourself. Don&apos;t show anyone else&apos;s private information (blur names, emails, faces of people who didn&apos;t agree, and client details), and nothing hateful, sexual, violent, illegal or misleading. Every video is reviewed before it goes public, and we may reject or remove any video or name, or reset ranks, at our discretion, including for fake likes or extra accounts.</p>
        <p>You keep ownership of your videos. By posting one you give SpinDay permission to show it on the site while it&apos;s up. Ask us anytime to take it down, or delete your account to remove all of them. Ranks and likes are just for fun: they have no cash value and don&apos;t show that anyone earned money.</p>

        <h2>Free and paid spins</h2>
        <p>You get one free spin a day, reset at midnight Toronto time. It&apos;s one per person: making extra accounts or using other tricks to get more free spins isn&apos;t allowed, and we may limit free spins per device or network.</p>
        <p>Extra spins are sold in packs, priced in US dollars. The price you see is the price you pay: there are no extra fees from us. Paid spins don&apos;t expire while SpinDay runs. All sales are final and we don&apos;t give refunds, except where the law requires it. Spins are delivered the moment you pay, so you agree that any right to change your mind ends on delivery. If you were charged twice or didn&apos;t get your spins, contact us and we&apos;ll fix it. Details are in the <Link href="/refunds">refund policy</Link>.</p>

        <h2>Unlimited monthly plan</h2>
        <p>The unlimited plan costs $10 USD a month and renews automatically each month until you cancel. You can cancel anytime from your account menu (Manage plan); you keep unlimited spins until the end of the month you&apos;ve paid for, and you won&apos;t be charged again. We don&apos;t give refunds for past payments or unused time, except where the law requires it (see the <Link href="/refunds">refund policy</Link>). Unlimited means normal personal use; automated or abusive spinning isn&apos;t allowed.</p>

        <h2>Using the site fairly</h2>
        <p>Don&apos;t try to break, overload or get around the site&apos;s limits, and don&apos;t copy the ideas and plans to resell them. We may suspend accounts that do.</p>

        <h2>The site is provided as is</h2>
        <p>We work to keep the ideas, steps, links and prices accurate, but we can&apos;t promise they&apos;re complete, current or right for you, or that the site will always be available. To the extent the law allows, SpinDay isn&apos;t liable for any loss or damage from using the site or trying an idea, and our total liability to you is limited to what you paid us in the last 12 months.</p>

        <h2>Changes</h2>
        <p>We add, change and remove ideas every week, and we may update these terms. If we make a big change, we&apos;ll say so on the site. Using SpinDay after a change means you accept the new terms.</p>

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
