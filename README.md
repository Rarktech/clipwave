# Clipwave

Content rewards for Nigerian creators. Brands, artists and streamers fund campaigns that pay per 1,000 views, and creators ("clippers") post clips and get paid in naira to their bank account.

> **Status:** front-end prototype. All data is mocked in `src/lib/*` and stored in `localStorage`; sign-in, payments, view tracking and payouts are simulated. Nothing here moves real money.

## What's in it

**Creators**
- Home, Discover (featured carousel, Top clips, rows, filters), campaign detail
- Submissions, Drafts (UGC approval before posting), Analytics, Earnings
- Finance: payout setup (ID check + bank account), withdrawals, auto-withdraw
- Settings, Support (FAQ, requests)

**Brands** (`/brand`)
- Overview, campaigns list, campaign dashboard (pause / extend / top up / end, views chart, top creators, CSV)
- 4-step campaign builder with funding (wallet, card, transfer, USSD) and a live Discover preview
- Review queue (checks, approve / reject with reason, bulk actions), wallet, business profile and team

**Accounts**
- Sign-up / log-in with Google or email code, onboarding for creator, brand or both

Dark theme by default, with light and "match device" themes (account menu → Theme).

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, pnpm. Planned: Supabase (auth, database, storage) and Paystack / Flutterwave (funding and payouts). See `supabase/migrations` and `.env.example`.

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. `pnpm build` makes a production build.
