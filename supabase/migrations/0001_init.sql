-- Clipwave initial schema.
-- Money is stored as integer kobo (₦1 = 100 kobo). Never use floats for money.
-- Row level security is on for every table. Anything without a policy is service-role only.

create extension if not exists pgcrypto;

-- ---------- types ----------
create type user_role as enum ('clipper', 'brand', 'admin');
create type org_role as enum ('owner', 'reviewer', 'finance');
create type kyb_status as enum ('not_started', 'pending', 'verified');
create type campaign_status as enum ('draft', 'in_review', 'live', 'paused', 'ended');
create type campaign_type as enum ('clipping', 'ugc', 'music', 'logo');
create type rate_kind as enum ('fixed', 'range', 'by_country');
create type platform as enum ('tiktok', 'instagram', 'youtube', 'x', 'facebook');
create type submission_status as enum ('pending', 'approved', 'rejected', 'flagged');
create type payout_status as enum ('requested', 'held', 'processing', 'paid', 'failed');

-- ---------- people ----------
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique,
  display_name text,
  role user_role not null default 'clipper',
  kyc_verified boolean not null default false, -- BVN/NIN check via provider; raw IDs never stored
  created_at timestamptz not null default now()
);

-- New sign-ups get a profile row automatically.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- brands ----------
create table organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  verified boolean not null default false,
  hue int not null default 270,          -- avatar colour until logos are uploaded
  about text,
  website text,
  telegram_name text,
  telegram_members int,
  rc_number text,
  kyb kyb_status not null default 'not_started',
  created_at timestamptz not null default now()
);

create table org_members (
  org_id uuid references organizations(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  role org_role not null default 'owner',
  primary key (org_id, profile_id)
);

-- security definer so policies can call it without recursing through org_members RLS
create function public.is_org_member(org uuid, roles org_role[] default null) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.org_members m
    where m.org_id = org and m.profile_id = auth.uid()
      and (roles is null or m.role = any(roles))
  );
$$;

-- ---------- campaigns ----------
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  org_id uuid not null references organizations(id),
  title text not null,
  category text not null,
  type campaign_type not null default 'clipping',
  format text check (format in ('clipping', 'ugc')),
  brief text,
  rules jsonb not null default '{}'::jsonb,   -- { dos: [], donts: [], hashtag, sound }
  status campaign_status not null default 'draft',
  rate_kind rate_kind not null default 'fixed',
  rate_min_kobo bigint not null check (rate_min_kobo > 0), -- fixed rate, range min, or Nigeria rate
  rate_max_kobo bigint,                                     -- range max, or rest-of-world rate
  min_views_to_pay int not null default 1000,
  max_per_creator_kobo bigint,
  max_per_post_kobo bigint,
  auto_approve boolean not null default false,
  fast_review boolean not null default false,
  budget_kobo bigint not null check (budget_kobo > 0),
  platforms platform[] not null,
  thumb text[] not null default array['#2a1446', '#7c3aed'], -- placeholder colours until uploads
  -- Counters kept up to date by the tracking worker; the ledger is the source of truth for money.
  paid_kobo bigint not null default 0,
  views_total bigint not null default 0,
  creators_count int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index on campaigns (status);
create index on campaigns (org_id);

create table campaign_members (
  campaign_id uuid references campaigns(id) on delete cascade,
  clipper_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (campaign_id, clipper_id)
);

-- ---------- connected social accounts ----------
create table social_accounts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  platform platform not null,
  platform_user_id text not null,
  handle text,
  avatar_url text,
  connected_at timestamptz not null default now(),
  unique (platform, platform_user_id)
);
create index on social_accounts (profile_id);

-- OAuth tokens live apart from the account row and have no policies: only the server can read them.
create table social_tokens (
  account_id uuid primary key references social_accounts(id) on delete cascade,
  access_token text not null,
  refresh_token text,
  scopes text[],
  expires_at timestamptz,
  refresh_expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- ---------- submissions and views ----------
create table submissions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id),
  clipper_id uuid not null references profiles(id),
  social_account_id uuid references social_accounts(id),
  platform platform not null,
  post_url text not null unique,
  platform_post_id text,                 -- filled once the post is matched to the connected account
  status submission_status not null default 'pending',
  reject_reason text,
  views bigint not null default 0,       -- latest verified count, copied from view_snapshots
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on submissions (campaign_id);
create index on submissions (clipper_id);
create index on submissions (social_account_id);

-- Append-only snapshots written by the tracking job.
create table view_snapshots (
  id bigserial primary key,
  submission_id uuid not null references submissions(id) on delete cascade,
  views bigint not null,
  likes bigint,
  comments bigint,
  shares bigint,
  captured_at timestamptz not null default now()
);
create index on view_snapshots (submission_id, captured_at desc);

-- ---------- money ----------
-- Double-entry ledger: every movement is a balanced set of entries sharing a txn_id.
create table ledger_accounts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('campaign_escrow', 'clipper_wallet', 'org_wallet', 'platform_fees', 'payout_clearing')),
  owner_id uuid,                          -- campaign, profile or organization id depending on kind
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
  amount_kobo bigint not null check (amount_kobo >= 100000), -- ₦1,000 minimum
  fee_kobo bigint not null default 0,                        -- ₦50 below ₦5,000, free above
  status payout_status not null default 'requested',
  bank_code text,
  account_last4 text,                    -- full account numbers stay with the payment provider
  provider_ref text,
  created_at timestamptz not null default now()
);

create index on payouts (clipper_id);
create index on org_members (profile_id);
create index on campaign_members (clipper_id);

-- ---------- row level security ----------
alter table profiles enable row level security;
alter table organizations enable row level security;
alter table org_members enable row level security;
alter table campaigns enable row level security;
alter table campaign_members enable row level security;
alter table social_accounts enable row level security;
alter table social_tokens enable row level security;
alter table submissions enable row level security;
alter table view_snapshots enable row level security;
alter table ledger_accounts enable row level security;
alter table ledger_entries enable row level security;
alter table payouts enable row level security;

-- profiles: anyone signed in can see handles (brands review creators); you edit only yours.
create policy "profiles readable by signed-in users" on profiles for select to authenticated using (true);
create policy "edit own profile" on profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id and role <> 'admin');

-- brands are public pages.
create policy "brands are public" on organizations for select using (true);
create policy "owners edit their brand" on organizations for update to authenticated
  using (public.is_org_member(id, array['owner']::org_role[]));

create policy "see your own teams" on org_members for select to authenticated
  using (profile_id = (select auth.uid()) or public.is_org_member(org_id));

-- campaigns: public once launched; the brand's team sees and edits all of theirs.
create policy "launched campaigns are public" on campaigns for select
  using (status in ('live', 'paused', 'ended'));
create policy "team sees own campaigns" on campaigns for select to authenticated
  using (public.is_org_member(org_id));
create policy "team creates drafts" on campaigns for insert to authenticated
  with check (public.is_org_member(org_id, array['owner']::org_role[]) and status = 'draft');
create policy "team edits own campaigns" on campaigns for update to authenticated
  using (public.is_org_member(org_id, array['owner']::org_role[]));

-- joining campaigns
create policy "see own joins" on campaign_members for select to authenticated
  using (clipper_id = (select auth.uid())
    or exists (select 1 from campaigns c where c.id = campaign_id and public.is_org_member(c.org_id)));
create policy "join live campaigns" on campaign_members for insert to authenticated
  with check (clipper_id = (select auth.uid())
    and exists (select 1 from campaigns c where c.id = campaign_id and c.status = 'live'));
create policy "leave campaigns" on campaign_members for delete to authenticated
  using (clipper_id = (select auth.uid()));

-- connected accounts: you see and remove yours; connecting goes through the server (OAuth callback).
create policy "see own social accounts" on social_accounts for select to authenticated
  using (profile_id = (select auth.uid()));
create policy "remove own social accounts" on social_accounts for delete to authenticated
  using (profile_id = (select auth.uid()));

-- submissions: the clipper and the brand's team can see them.
create policy "see own or team submissions" on submissions for select to authenticated
  using (clipper_id = (select auth.uid())
    or exists (select 1 from campaigns c where c.id = campaign_id and public.is_org_member(c.org_id)));
create policy "submit to joined campaigns" on submissions for insert to authenticated
  with check (clipper_id = (select auth.uid()) and status = 'pending' and views = 0
    and exists (select 1 from campaign_members m join campaigns c on c.id = m.campaign_id
                where m.campaign_id = submissions.campaign_id and m.clipper_id = (select auth.uid())
                  and c.status = 'live' and submissions.platform = any(c.platforms)));
create policy "team reviews submissions" on submissions for update to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id
                 and public.is_org_member(c.org_id, array['owner', 'reviewer']::org_role[])));

create policy "see snapshots of visible submissions" on view_snapshots for select to authenticated
  using (exists (select 1 from submissions s where s.id = submission_id));

create policy "see own payouts" on payouts for select to authenticated
  using (clipper_id = (select auth.uid()));

-- Stop reviewers rewriting anything but the review fields.
create function public.guard_submission_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.role()) = 'authenticated' then
    if new.campaign_id <> old.campaign_id or new.clipper_id <> old.clipper_id
       or new.post_url <> old.post_url or new.views <> old.views
       or new.platform <> old.platform or new.platform_post_id is distinct from old.platform_post_id then
      raise exception 'only status and reject_reason can be changed';
    end if;
    new.reviewed_at := now();
  end if;
  return new;
end $$;
create trigger guard_submission_update before update on submissions
  for each row execute function public.guard_submission_update();

-- Stop brand owners changing money counters or approving their own campaigns.
create function public.guard_campaign_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.role()) = 'authenticated' then
    if new.paid_kobo <> old.paid_kobo or new.views_total <> old.views_total
       or new.creators_count <> old.creators_count or new.org_id <> old.org_id then
      raise exception 'counters are managed by the platform';
    end if;
    if new.status = 'live' and old.status in ('draft', 'in_review') then
      raise exception 'campaigns go live after review';
    end if;
  end if;
  return new;
end $$;
create trigger guard_campaign_update before update on campaigns
  for each row execute function public.guard_campaign_update();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- is_org_member only answers about the caller's own memberships; anon never needs it.
revoke execute on function public.is_org_member(uuid, org_role[]) from public, anon;
grant execute on function public.is_org_member(uuid, org_role[]) to authenticated;
