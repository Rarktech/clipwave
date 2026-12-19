-- Onboarding: what sign-up collects, and a safe way for a new user to create their brand.

create type account_type as enum ('creator', 'brand', 'both');

alter table profiles
  add column account_type account_type,
  add column language text,
  add column interests text[] not null default '{}',
  -- Handles typed during onboarding. Unverified until the account is connected through the platform.
  add column claimed_socials jsonb not null default '{}'::jsonb,
  add column onboarded_at timestamptz,
  add constraint username_format check (username ~ '^[a-z0-9_.]{3,30}$');

-- Where a creator gets paid. Only the owner can see or change it.
create table payout_accounts (
  profile_id uuid primary key references profiles(id) on delete cascade,
  bank text not null,
  account_number text not null check (account_number ~ '^[0-9]{10}$'),
  account_name text not null,
  updated_at timestamptz not null default now()
);
alter table payout_accounts enable row level security;
create policy "own payout account" on payout_accounts for all to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

alter table organizations add column kind text, add column category text;

create table org_invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  email text not null,
  role org_role not null default 'reviewer',
  invited_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  unique (org_id, email)
);
create index on org_invites (invited_by);
alter table org_invites enable row level security;
create policy "team sees invites" on org_invites for select to authenticated using (public.is_org_member(org_id));
create policy "owners invite" on org_invites for insert to authenticated
  with check (public.is_org_member(org_id, array['owner']::org_role[]) and invited_by = (select auth.uid()));

-- Reserved usernames.
create table reserved_usernames (username text primary key);
insert into reserved_usernames values ('admin'), ('clipwave'), ('support'), ('help'), ('root'), ('official');
alter table reserved_usernames enable row level security;
create policy "anyone reads reserved names" on reserved_usernames for select using (true);

create function public.block_reserved_username() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.username is not null and exists (select 1 from public.reserved_usernames r where r.username = new.username) then
    raise exception 'That username is reserved' using errcode = '23505';
  end if;
  return new;
end $$;
create trigger block_reserved_username before insert or update of username on profiles
  for each row execute function public.block_reserved_username();

-- Creates a brand owned by the caller and returns its id. Slug is made unique automatically.
create function public.create_brand(p_name text, p_kind text, p_category text, p_website text, p_rc text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  base text;
  s text;
  n int := 1;
  org uuid;
begin
  if uid is null then raise exception 'Sign in first'; end if;
  if length(trim(p_name)) < 2 then raise exception 'Add your business or artist name'; end if;
  if (select count(*) from public.org_members where profile_id = uid and role = 'owner') >= 5 then
    raise exception 'You can own up to 5 brands';
  end if;
  base := trim(both '-' from regexp_replace(lower(trim(p_name)), '[^a-z0-9]+', '-', 'g'));
  if base = '' then base := 'brand'; end if;
  s := base;
  while exists (select 1 from public.organizations where slug = s) loop
    n := n + 1;
    s := base || '-' || n;
  end loop;
  insert into public.organizations (slug, name, kind, category, website, rc_number, hue, kyb)
  values (s, trim(p_name), p_kind, p_category, nullif(trim(p_website), ''), nullif(trim(p_rc), ''),
          (abs(hashtext(s)) % 360), case when nullif(trim(p_rc), '') is null then 'not_started' else 'pending' end::public.kyb_status)
  returning id into org;
  insert into public.org_members (org_id, profile_id, role) values (org, uid, 'owner');
  return org;
end $$;
revoke execute on function public.create_brand(text, text, text, text, text) from public, anon;
grant execute on function public.create_brand(text, text, text, text, text) to authenticated;
