import Footer from "@/components/Footer";
import { BUSINESS_LOCATION, BUSINESS_NAME, CONTACT_EMAIL, LEGAL_UPDATED, MIN_AGE } from "@/lib/site";

export const metadata = { title: "Privacy · SpinDay" };

export default function Privacy() {
  return (
    <>
      <main className="in legal" id="main">
        <h1>Privacy</h1>
        <p>Last updated: {LEGAL_UPDATED}. This page explains what SpinDay keeps about you and why. SpinDay is run by {BUSINESS_NAME}, {BUSINESS_LOCATION}, which is responsible for your data. Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

        <h2>If you spin without an account</h2>
        <ul>
          <li>A random id saved in a cookie on your browser, so we know you&apos;ve used today&apos;s free spin, can keep your streak and paid spins, and can avoid giving you an idea you&apos;ve already landed on.</li>
          <li>A scrambled (salted and hashed) version of your network address, used only to stop the free spin being claimed over and over from the same network. We don&apos;t store the address itself, and these records are deleted after a few days.</li>
          <li>Which ideas you landed on, when, and the filters you picked.</li>
        </ul>

        <h2>If you add your email or sign in</h2>
        <ul>
          <li>Your email address, plus your name and picture if you sign in with Google, so you can sign in and keep your streak. We only use your email to sign you in and for receipts.</li>
          <li>Your free-spin date, paid spins, streak and the ideas you landed on. Anything from before you signed in is moved onto your account.</li>
        </ul>

        <h2>Payments</h2>
        <p>Card, Apple Pay and Google Pay details go straight to Stripe. We never see or store them. We keep a record of each purchase (pack, amount and date) and, for the monthly plan, its status. Stripe emails your receipt.</p>

        <h2>Leaderboard and proof videos</h2>
        <p>If you pick a leaderboard name, that name, your rank and your spin and streak counts are shown publicly. Your email is never shown. Videos you post are stored privately until we review them; approved videos are shown on the leaderboard with your name, the idea and your caption, and others can like them. We delete rejected videos. Email us to take down a single video, or delete your account to remove your videos and your name from the leaderboard.</p>

        <h2>Kept only in your browser</h2>
        <p>The steps you tick off in a plan, your filter choices and whether you closed the cookie notice are saved in your own browser, not on our servers.</p>

        <h2>Cookies</h2>
        <p>We only use cookies the site needs to work: your guest id and your sign-in session. There are no advertising, analytics or tracking cookies, and no tracking scripts from other companies, so there is nothing optional to switch off. Stripe sets its own cookies on its checkout page to process payments and prevent fraud.</p>

        <h2>What we don&apos;t do</h2>
        <p>We don&apos;t sell or rent your data, and we don&apos;t send marketing email. The only emails you get are the sign-in link you ask for and payment receipts. If we ever start a newsletter, it will be opt-in and every email will have an unsubscribe link.</p>

        <h2>Who handles it</h2>
        <p>Supabase stores accounts, spins and proof videos, Stripe handles payments, Vercel hosts the site and Google handles Google sign-in. These services may store data outside your country, including in the United States.</p>

        <h2>How long we keep it</h2>
        <p>We keep your account data until you delete your account. Guest data is tied to the cookie in your browser. Purchase records are kept as long as tax and accounting rules require, even after you delete your account, but they are no longer linked to your email on our side.</p>

        <h2>Your choices and rights</h2>
        <p><b>Delete your account yourself:</b> sign in, open your account menu and choose Delete my account. This cancels any plan and permanently deletes your sign-in, email, spins, streak, leaderboard name, videos and likes. It can&apos;t be undone.</p>
        <p>If you spin without an account, clearing your browser cookies removes your guest id.</p>
        <p>You can also email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> to see, correct, get a copy of or delete what we hold about you, or to object to how we use it. We reply within 30 days. Depending on where you live (for example Canada, the EU, the UK or California) you may have extra rights, including complaining to your privacy regulator.</p>

        <h2>Children</h2>
        <p>SpinDay is not for children under {MIN_AGE}, and we don&apos;t knowingly collect their information. If you&apos;re under 18 you need a parent or guardian&apos;s permission. If you believe a child under {MIN_AGE} has given us information, email us and we&apos;ll delete it.</p>

        <h2>Changes</h2>
        <p>If we change this policy in a way that matters, we&apos;ll say so on the site and update the date above.</p>
      </main>
      <Footer />
    </>
  );
}
