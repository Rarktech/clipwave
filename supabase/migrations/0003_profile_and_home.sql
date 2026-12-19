-- Settings fields, avatar uploads, and the numbers on the creator Home page.

alter table profiles
  add column bio text check (char_length(bio) <= 300),
  add column avatar_url text,
  add column show_on_leaderboards boolean not null default true;

-- Lets earnings be reported per campaign.
alter table ledger_entries add column campaign_id uuid references campaigns(id);
create index on ledger_entries (campaign_id);

-- Public avatar images, one folder per user.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "upload own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "replace own avatar" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Everything the creator Home page shows, for the signed-in user only.
-- Wallet money comes from the ledger; "pending" is an estimate from approved and pending
-- clips' views at the campaign's base rate, minus what has already been paid.
create function public.my_home() returns jsonb
language sql stable security definer set search_path = '' as $$
  with me as (select auth.uid() as id),
  wallet as (
    select a.id from public.ledger_accounts a, me where a.kind = 'clipper_wallet' and a.owner_id = me.id
  ),
  entries as (
    select e.* from public.ledger_entries e where e.account_id in (select id from wallet)
  ),
  subs as (
    select s.* from public.submissions s, me where s.clipper_id = me.id
  ),
  joined as (
    select m.campaign_id, m.joined_at from public.campaign_members m, me where m.clipper_id = me.id
  )
  select jsonb_build_object(
    'earned', coalesce((select sum(amount_kobo) from entries where amount_kobo > 0), 0) / 100,
    'balance', coalesce((select sum(amount_kobo) from entries), 0) / 100,
    'views', coalesce((select sum(views) from subs where status = 'approved'), 0),
    'submissions', (select count(*) from subs),
    'socials', (select count(*) from public.social_accounts a, me where a.profile_id = me.id),
    'joined', (select count(*) from joined),
    'campaigns', coalesce((
      select jsonb_agg(jsonb_build_object(
        'slug', c.slug,
        'paid', coalesce((select sum(e.amount_kobo) from entries e where e.campaign_id = c.id and e.amount_kobo > 0), 0) / 100,
        'pending', greatest(0,
          coalesce((select sum(s.views) from subs s where s.campaign_id = c.id and s.status in ('pending', 'approved')), 0) * c.rate_min_kobo / 100000
          - coalesce((select sum(e.amount_kobo) from entries e where e.campaign_id = c.id and e.amount_kobo > 0), 0) / 100),
        'submissions', (select count(*) from subs s where s.campaign_id = c.id)
      ) order by j.joined_at desc)
      from joined j join public.campaigns c on c.id = j.campaign_id
      where c.status in ('live', 'paused')
    ), '[]'::jsonb)
  );
$$;
revoke execute on function public.my_home() from public, anon;
grant execute on function public.my_home() to authenticated;

-- Storage needs read access to your own folder to replace or clean up files.
create policy "list own avatars" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
