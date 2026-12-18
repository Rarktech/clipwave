import Link from "next/link";
import { btn } from "@/components/brand-styles";
import { AnnouncementBar, Check, EmailForm, Faq } from "@/components/landing";
import { FeatureBento } from "@/components/landing-bento";
import { Globe } from "@/components/globe";
import { HowItWorks } from "@/components/how-it-works";
import { BRAND_NAME } from "@/lib/brand";

export const metadata = { title: `${BRAND_NAME} — Pay Nigerian creators for real views` };

const PARTNERS = ["Lagos Sound Co.", "Ember Pictures", "Kudi", "Gidi Laughs", "Pitchside NG", "NaijaPlay"];

const FAQ: [string, string][] = [
  ["How much can a creator earn per clip?", "There is no cap. A clip keeps earning at the campaign's rate per 1,000 views until the campaign budget runs out."],
  ["Are the views real?", "Every clip is checked for bots and fake engagement. You only pay for verified views from real people."],
  ["What is the minimum budget?", "You can launch a campaign from ₦100,000. Top it up from your wallet at any time."],
  ["How do I pay?", "Fund your wallet by bank transfer or card in naira. Creators are paid out to their Nigerian bank accounts."],
  ["Which payout models can I use?", "Pay per 1,000 views, a fixed fee per post, a monthly retainer, or a prize pool split between top creators."],
  [`How much does ${BRAND_NAME} cost?`, "Launching is free. We take a 10% fee on the budget you spend, and nothing on unspent money."],
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <AnnouncementBar />
      <nav className="sticky top-0 z-30 bg-page-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-display">
            <span className="bg-accent-gradient size-7 rounded-lg" /> {BRAND_NAME}
          </Link>
          <div className="hidden gap-5 text-sm text-page-text-muted lg:flex">
            <Link href="/discover" className="hover:text-page-text">Discover</Link>
            <Link href="/creators" className="hover:text-page-text">For creators</Link>
            <a href="#how" className="hover:text-page-text">For brands</a>
            <a href="#faq" className="hover:text-page-text">FAQ</a>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className={`${btn.secondary} hidden sm:inline-flex`}>Log in</Link>
            <Link href="/signup" className={`${btn.inverse} h-[39px]`}>Get started</Link>
          </div>
        </div>
      </nav>

      <main className="px-4">
        {/* Hero */}
        <section className="mx-auto max-w-[980px] pt-14 text-center sm:pt-20">
          <h1 className="text-[clamp(34px,7.4vw,52px)] font-bold leading-[0.95] tracking-[-0.03em] lg:text-[64px]">
            Turn Nigerian creators into your <span className="text-accent-gradient">marketing team</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[660px] text-base opacity-70 sm:text-[17px]">
            Fund a campaign, set a rate per 1,000 views, and let hundreds of clippers post about your brand. You only pay for real, verified views — in naira.
          </p>
          <div className="relative mx-auto mt-10 aspect-video max-w-[860px] overflow-hidden rounded-[16px] sm:rounded-[22px]" style={{ background: "linear-gradient(135deg,#A855F7,#7C3AED 55%,#5B21B6)" }}>
            <div className="absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full bg-white/20 backdrop-blur">
                <span className="ml-1 size-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-white" />
              </span>
            </div>
            <p className="absolute bottom-4 left-5 text-left text-sm font-semibold text-white sm:text-base">How {BRAND_NAME} works — 90 seconds</p>
          </div>
          <EmailForm />
          <div className="mx-auto mt-12 grid max-w-[900px] grid-cols-3 gap-x-6 gap-y-4 md:grid-cols-6">
            {PARTNERS.map((p) => <span key={p} className="text-sm font-semibold opacity-40">{p}</span>)}
          </div>
        </section>

        {/* Testimonial */}
        <section className="mx-auto mt-24 max-w-[1100px] rounded-[32px] bg-card-bg px-6 py-12 sm:rounded-[56px] sm:px-14 sm:py-16">
          <p className="bg-gradient-to-b from-page-text to-page-text/40 bg-clip-text text-[26px] font-semibold leading-tight tracking-display text-transparent sm:text-[52px]">
            “Our launch reached 4 million views in two weeks, and we paid only for the views that were real.”
          </p>
          <div className="mt-8 flex items-center gap-3">
            <span className="bg-accent-gradient size-10 rounded-full" />
            <div className="text-sm"><p className="font-semibold">Head of Marketing</p><p className="text-page-text-muted">Sample brand, Lagos</p></div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto mt-24 max-w-[1200px] scroll-mt-20">
          <h2 className="text-center text-[32px] font-bold leading-tight tracking-display sm:text-[44px]">From brief to paid views in three steps</h2>
          <p className="mx-auto mb-10 mt-3 max-w-[560px] text-center text-base opacity-70">You set the rules once. Creators do the posting, and we do the counting.</p>
          <HowItWorks />
        </section>


        {/* Bento */}
        <section className="mx-auto mt-24 max-w-[1220px]">
          <h2 className="mb-8 text-[32px] font-bold tracking-display sm:text-[44px]">Built for results.</h2>
          <FeatureBento />
        </section>

        {/* Globe */}
        <section className="mx-auto mt-24 max-w-[1100px] text-center">
          <h2 className="text-[32px] font-bold leading-tight tracking-display sm:text-[44px]">Views from everywhere, paid in naira</h2>
          <p className="mx-auto mt-3 max-w-[560px] text-base opacity-70">Creators across Nigeria post your campaign, and audiences from Lagos to London watch it. Drag the globe to look around.</p>
          <Globe />
        </section>

        {/* CTA */}
        <section className="relative mx-auto mt-24 max-w-[1100px] overflow-hidden rounded-[28px] border-[0.5px] border-fg/10 bg-card-bg p-8 sm:rounded-[40px] sm:p-14">
          <div className="bg-accent-gradient pointer-events-none absolute -right-20 -top-20 size-72 rounded-full opacity-40 blur-3xl" />
          <h2 className="relative max-w-[560px] text-[30px] font-bold leading-tight tracking-display sm:text-[44px]">Run your next campaign with {BRAND_NAME}</h2>
          <ul className="relative mt-8 grid gap-3 sm:grid-cols-2">
            <Check>Thousands of Nigerian creators</Check><Check>Real-time view analytics</Check>
            <Check>Payouts handled in naira</Check><Check>Support whenever you need it</Check>
          </ul>
          <div className="relative mt-8 flex flex-wrap gap-2">
            <Link href="/onboarding/brand" className={`${btn.inverse} h-11 px-6`}>Launch a campaign</Link>
            <Link href="/support" className={`${btn.secondary} h-11 px-6`}>Talk to us</Link>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto mt-24 max-w-[700px] scroll-mt-20">
          <h2 className="mb-8 text-center text-[32px] font-bold tracking-display sm:text-[44px]">Before you ask…</h2>
          <Faq items={FAQ} />
          <p className="mt-8 text-center text-sm text-page-text-muted">More questions? <Link href="/support" className="text-accent-400 hover:underline">Talk to our support team</Link></p>
        </section>
      </main>

      <footer className="mx-auto mt-24 flex max-w-[1100px] flex-wrap justify-between gap-4 border-t border-fg/[0.06] px-4 py-8 text-sm text-page-text-muted">
        <span>© 2026 {BRAND_NAME}</span>
        <span className="flex gap-4"><Link href="/discover">Discover</Link><Link href="/signup">Sign up</Link></span>
      </footer>
    </div>
  );
}
