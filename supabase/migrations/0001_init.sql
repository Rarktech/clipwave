-- Initial schema for the Nigerian content rewards platform (see PRD).
-- All money is stored as integer kobo (₦1 = 100 kobo). Never use floats for money.

create type user_role as enum ('clipper', 'brand', 'admin');
create type campaign_status as enum ('draft', 'pending_funding', 'live', 'paused', 'ended');
create type rate_kind as enum ('fixed', 'range', 'geo');
create type platform as enum ('tiktok', 'instagram', 'youtube', 'x', 'facebook');
create type submission_status as enum ('pending', 'approved', 'rejected', 'flagged');
create type payout_status as enum ('requested', 'held', 'processing', 'paid', 'failed');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  role user_role not null default 'clipper',
  kyc_verified boolean not null default false, -- BVN/NIN check via provider; raw IDs never stored here
  whatsapp_opt_in boolean not null default false,
  created_at timestamptz not null default now()
);

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  verified boolean not null default false,
  owner_id uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id),
  title text not null,
  category text not null,
  brief text,
  status campaign_status not null default 'draft',
  rate_kind rate_kind not null default 'fixed',
  rate_min_kobo bigint not null,          -- fixed rate, range min, or Nigeria rate (geo)
  rate_max_kobo bigint,                   -- range max, or rest-of-world rate (geo)
  min_views_for_payout int not null default 1000,
  budget_kobo bigint not null check (budget_kobo > 0),
  platforms platform[] not null,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table campaign_members (
  campaign_id uuid references campaigns(id) on delete cascade,
  clipper_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (campaign_id, clipper_id)
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id),
  clipper_id uuid not null references profiles(id),
  platform platform not null,
  post_url text not null unique,
  status submission_status not null default 'pending',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Append-only view snapshots from the polling worker.
create table view_snapshots (
  id bigserial primary key,
  submission_id uuid not null references submissions(id) on delete cascade,
  views bigint not null,
  views_ng bigint,                        -- for geo-rate campaigns, when the platform exposes it
  captured_at timestamptz not null default now()
);

-- Double-entry ledger. Every money movement is a balanced set of entries sharing a txn_id.
create table ledger_accounts (
  id uuid primary key default gen_random_uuid(),
  kind text not null,                     -- 'campaign_escrow' | 'clipper_wallet' | 'platform_fees' | 'payout_clearing'
  owner_id uuid,                          -- campaign id or profile id, depending on kind
  unique (kind, owner_id)
);

create table ledger_entries (
  id bigserial primary key,
  txn_id uuid not null,
  account_id uuid not null references ledger_accounts(id),
  amount_kobo bigint not null,            -- positive = credit, negative = debit
  memo text,
  created_at timestamptz not null default now()
);
create index on ledger_entries (txn_id);
create index on ledger_entries (account_id);

create table payouts (
  id uuid primary key default gen_random_uuid(),
  clipper_id uuid not null references profiles(id),
  amount_kobo bigint not null check (amount_kobo >= 500000), -- ₦5,000 minimum
  status payout_status not null default 'requested',
  release_after timestamptz not null default now() + interval '72 hours',
  provider_ref text,
  created_at timestamptz not null default now()
);

-- Row level security: on everywhere; policies to be written per screen.
alter table profiles enable row level security;
alter table organizations enable row level security;
alter table campaigns enable row level security;
alter table campaign_members enable row level security;
alter table submissions enable row level security;
alter table view_snapshots enable row level security;
alter table ledger_accounts enable row level security;
alter table ledger_entries enable row level security;
alter table payouts enable row level security;

create policy "live campaigns are public" on campaigns for select using (status = 'live');
create policy "own profile" on profiles for select using (auth.uid() = id);
create policy "own submissions" on submissions for select using (auth.uid() = clipper_id);
create policy "own payouts" on payouts for select using (auth.uid() = clipper_id);
