-- Admin moderation (campaigns, brands, flagged clips, disputes) and notifications (in-app, email, Telegram).

-- ---------- 1. Close self-service holes ----------
-- Users could set kyc_verified on themselves, and brand owners could verify their own brand.
revoke update on public.profiles from authenticated;
grant update (username, display_name, role, account_type, language, interests, claimed_socials,
              onboarded_at, bio, avatar_url, show_on_leaderboards) on public.profiles to authenticated;

revoke update on public.organizations from authenticated;
grant update (name, about, website, telegram_name, hue, category, kind, rc_number) on public.organizations to authenticated;

-- Money counters, ids and timestamps are never client-editable.
revoke update on public.campaigns from authenticated;
grant update (title, category, type, format, brief, rules, status, rate_kind, rate_min_kobo, rate_max_kobo,
              min_views_to_pay, max_per_creator_kobo, max_per_post_kobo, auto_approve, fast_review,
              budget_kobo, platforms, thumb, starts_at, ends_at) on public.campaigns to authenticated;

revoke update on public.submissions from authenticated;
grant update (status, reject_reason) on public.submissions to authenticated;

-- ---------- 2. Who is an admin ----------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- 3. Moderation fields ----------
alter table public.campaigns
  add column review_note text,            -- why it was sent back or paused, shown to the brand
  add column reviewed_at timestamptz,
  add column admin_paused boolean not null default false;
alter table public.submissions add column flag_reason text;
alter table public.organizations add column kyb_note text;

-- Brands can't un-pause a campaign the platform paused.
create or replace function public.guard_campaign_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.role()) = 'authenticated' and coalesce(current_setting('clipwave.internal', true), '') <> '1' then
    if new.paid_kobo <> old.paid_kobo or new.views_total <> old.views_total
       or new.creators_count <> old.creators_count or new.org_id <> old.org_id then
      raise exception 'counters are managed by the platform';
    end if;
    if new.status = 'live' and old.status in ('draft', 'in_review') then
      raise exception 'campaigns go live after review';
    end if;
    if old.admin_paused and new.status <> old.status then
      raise exception 'this campaign was paused by Clipwave; contact support';
    end if;
  end if;
  return new;
end $$;

create type public.dispute_status as enum ('open', 'upheld', 'denied');
create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  clipper_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 10 and 1000),
  status public.dispute_status not null default 'open',
  resolution text,
  resolved_by uuid references public.profiles(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index disputes_one_open on public.disputes (submission_id) where status = 'open';
create index on public.disputes (clipper_id);
create index on public.disputes (status);
alter table public.disputes enable row level security;
create policy "see own disputes" on public.disputes for select to authenticated
  using (clipper_id = (select auth.uid()) or public.is_admin());

create table public.admin_actions (
  id bigint generated always as identity primary key,
  admin_id uuid not null references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id uuid not null,
  note text,
  created_at timestamptz not null default now()
);
create index on public.admin_actions (created_at desc);
alter table public.admin_actions enable row level security;
create policy "admins read the log" on public.admin_actions for select to authenticated using (public.is_admin());

-- Admins can see everything they moderate.
create policy "admins see all campaigns" on public.campaigns for select to authenticated using (public.is_admin());
create policy "admins see all submissions" on public.submissions for select to authenticated using (public.is_admin());
create policy "admins see all payouts" on public.payouts for select to authenticated using (public.is_admin());
create policy "admins see all teams" on public.org_members for select to authenticated using (public.is_admin());

-- ---------- 4. Notifications ----------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,          -- e.g. clip_approved, campaign_live, payout_paid
  topic text not null check (topic in ('new_campaigns', 'reviews', 'payouts', 'account')),
  title text not null,
  body text,
  href text,
  read_at timestamptz,
  email_state text not null default 'pending' check (email_state in ('pending', 'sent', 'skipped', 'failed')),
  telegram_state text not null default 'pending' check (telegram_state in ('pending', 'sent', 'skipped', 'failed')),
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
create index notifications_undelivered on public.notifications (created_at)
  where email_state = 'pending' or telegram_state = 'pending';
alter table public.notifications enable row level security;
create policy "see own notifications" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "mark own notifications read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
alter publication supabase_realtime add table public.notifications;

create table public.notification_prefs (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email boolean not null default true,
  telegram boolean not null default true,
  new_campaigns boolean not null default true,
  reviews boolean not null default true,
  payouts boolean not null default true,
  telegram_chat_id bigint unique,
  telegram_username text,
  telegram_link_code text unique,
  telegram_link_expires timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.notification_prefs enable row level security;
create policy "own prefs" on public.notification_prefs for select to authenticated using (user_id = (select auth.uid()));
create policy "create own prefs" on public.notification_prefs for insert to authenticated with check (user_id = (select auth.uid()));
create policy "edit own prefs" on public.notification_prefs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke insert, update on public.notification_prefs from authenticated;
grant insert (user_id, email, telegram, new_campaigns, reviews, payouts, updated_at) on public.notification_prefs to authenticated;
grant update (email, telegram, new_campaigns, reviews, payouts, updated_at) on public.notification_prefs to authenticated;

-- Internal: write one notification. Not callable by clients.
create function public.notify(p_user uuid, p_kind text, p_topic text, p_title text, p_body text, p_href text)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, topic, title, body, href)
  values (p_user, p_kind, p_topic, p_title, p_body, p_href);
$$;

-- Internal: notify a brand's owners and reviewers.
create function public.notify_org(p_org uuid, p_kind text, p_topic text, p_title text, p_body text, p_href text)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, topic, title, body, href)
  select m.profile_id, p_kind, p_topic, p_title, p_body, p_href
  from public.org_members m where m.org_id = p_org and m.role in ('owner', 'reviewer');
$$;

-- Clip events
create function public.on_submission_event() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c record;
begin
  if coalesce(current_setting('clipwave.quiet', true), '') = '1' then return null; end if;
  select id, slug, title, org_id into c from public.campaigns where id = new.campaign_id;
  if tg_op = 'INSERT' then
    perform public.notify_org(c.org_id, 'clip_submitted', 'reviews', 'New clip to review',
      'A creator submitted a clip for "' || c.title || '".', '/brand/review');
  elsif new.status is distinct from old.status then
    if new.status = 'approved' then
      perform public.notify(new.clipper_id, 'clip_approved', 'reviews', 'Your clip was approved',
        'Your clip for "' || c.title || '" is approved and now earns for its views.', '/submissions');
    elsif new.status = 'rejected' then
      perform public.notify(new.clipper_id, 'clip_rejected', 'reviews', 'Your clip was not approved',
        coalesce('Reason: ' || new.reject_reason, 'Your clip for "' || c.title || '" was not approved.') || ' You can appeal from Submissions.', '/submissions');
    elsif new.status = 'flagged' then
      perform public.notify(new.clipper_id, 'clip_flagged', 'reviews', 'Your clip is being checked',
        'We are checking the views on your clip for "' || c.title || '". Earnings are on hold until we finish.', '/submissions');
    end if;
  end if;
  return null;
end $$;
create trigger notify_submission after insert or update of status on public.submissions
  for each row execute function public.on_submission_event();

-- Campaign events
create function public.on_campaign_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is not distinct from old.status and new.admin_paused is not distinct from old.admin_paused then
    return null;
  end if;
  if new.status = 'live' and old.status = 'in_review' then
    perform public.notify_org(new.org_id, 'campaign_live', 'reviews', 'Your campaign is live',
      '"' || new.title || '" was approved and creators can join now.', '/brand/campaigns/' || new.slug);
    -- Creators who want new campaigns and like this category (or haven't picked any)
    insert into public.notifications (user_id, kind, topic, title, body, href)
    select p.id, 'campaign_new', 'new_campaigns', 'New campaign: ' || new.title,
           'Paying from ₦' || to_char(new.rate_min_kobo / 100, 'FM999,999,999') || ' per 1K views. Join before the budget runs out.',
           '/campaigns/' || new.slug
    from public.profiles p
    left join public.notification_prefs np on np.user_id = p.id
    where p.account_type in ('creator', 'both') and coalesce(np.new_campaigns, true)
      and (cardinality(p.interests) = 0 or lower(new.category) = any (select lower(x) from unnest(p.interests) x))
    limit 5000;
  elsif new.status = 'draft' and old.status = 'in_review' then
    perform public.notify_org(new.org_id, 'campaign_changes', 'reviews', 'Your campaign needs changes',
      coalesce(new.review_note, 'Please review the campaign details and submit again.'), '/brand/campaigns/' || new.slug);
  elsif new.admin_paused and not old.admin_paused then
    perform public.notify_org(new.org_id, 'campaign_paused', 'reviews', 'Your campaign was paused',
      coalesce(new.review_note, 'Clipwave paused "' || new.title || '". Contact support for details.'), '/brand/campaigns/' || new.slug);
  elsif old.admin_paused and not new.admin_paused then
    perform public.notify_org(new.org_id, 'campaign_resumed', 'reviews', 'Your campaign is running again',
      '"' || new.title || '" is live again.', '/brand/campaigns/' || new.slug);
  end if;
  return null;
end $$;
create trigger notify_campaign after update of status, admin_paused on public.campaigns
  for each row execute function public.on_campaign_event();

-- Brand verification
create function public.on_org_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.verified and not old.verified then
    perform public.notify_org(new.id, 'brand_verified', 'account', 'Your brand is verified',
      new.name || ' now shows the verified badge on its campaigns.', '/brand/profile');
  elsif new.kyb = 'not_started' and old.kyb = 'pending' then
    perform public.notify_org(new.id, 'brand_kyb_changes', 'account', 'We could not verify your brand yet',
      coalesce(new.kyb_note, 'Please check your business details and try again.'), '/brand/profile');
  end if;
  return null;
end $$;
create trigger notify_org after update of verified, kyb on public.organizations
  for each row execute function public.on_org_event();

-- Disputes
create function public.on_dispute_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'upheld' and old.status = 'open' then
    perform public.notify(new.clipper_id, 'dispute_upheld', 'reviews', 'Your appeal was accepted',
      coalesce(new.resolution, 'Your clip is approved and now earns for its views.'), '/submissions');
  elsif new.status = 'denied' and old.status = 'open' then
    perform public.notify(new.clipper_id, 'dispute_denied', 'reviews', 'Your appeal was not accepted',
      coalesce(new.resolution, 'The original decision stands.'), '/submissions');
  end if;
  return null;
end $$;
create trigger notify_dispute after update of status on public.disputes
  for each row execute function public.on_dispute_event();

-- Payouts
create function public.on_payout_event() returns trigger
language plpgsql security definer set search_path = '' as $$
declare amt text := '₦' || to_char(new.amount_kobo / 100, 'FM999,999,999');
begin
  if new.status is not distinct from old.status then return null; end if;
  if new.status = 'paid' then
    perform public.notify(new.clipper_id, 'payout_paid', 'payouts', 'Payout sent', amt || ' is on its way to your bank account.', '/finance');
  elsif new.status = 'failed' then
    perform public.notify(new.clipper_id, 'payout_failed', 'payouts', 'Payout failed', amt || ' could not be sent. Check your bank details in Settings.', '/finance');
  elsif new.status = 'held' then
    perform public.notify(new.clipper_id, 'payout_held', 'payouts', 'Payout on hold', amt || ' is on hold while we check recent views.', '/finance');
  end if;
  return null;
end $$;
create trigger notify_payout after update of status on public.payouts
  for each row execute function public.on_payout_event();

revoke execute on function public.notify(uuid, text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.notify_org(uuid, text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.on_submission_event() from public, anon, authenticated;
revoke execute on function public.on_campaign_event() from public, anon, authenticated;
revoke execute on function public.on_org_event() from public, anon, authenticated;
revoke execute on function public.on_dispute_event() from public, anon, authenticated;
revoke execute on function public.on_payout_event() from public, anon, authenticated;

-- ---------- 5. Creator appeals ----------
create function public.open_dispute(p_submission uuid, p_reason text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare d uuid;
begin
  if not exists (select 1 from public.submissions where id = p_submission and clipper_id = (select auth.uid()) and status = 'rejected') then
    raise exception 'You can only appeal your own rejected clips';
  end if;
  if char_length(trim(coalesce(p_reason, ''))) < 10 then raise exception 'Tell us a little more (at least 10 characters)'; end if;
  if exists (select 1 from public.disputes where submission_id = p_submission and status <> 'open') then
    raise exception 'This clip was already appealed';
  end if;
  insert into public.disputes (submission_id, clipper_id, reason) values (p_submission, (select auth.uid()), trim(p_reason))
  returning id into d;
  return d;
exception when unique_violation then
  raise exception 'You already have an open appeal for this clip';
end $$;
revoke execute on function public.open_dispute(uuid, text) from public, anon;
grant execute on function public.open_dispute(uuid, text) to authenticated;

-- ---------- 6. Admin actions (each one is checked and logged) ----------
create function public.admin_guard() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return (select auth.uid());
end $$;
revoke execute on function public.admin_guard() from public, anon, authenticated;

create function public.admin_review_campaign(p_campaign uuid, p_approve boolean, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare a uuid := public.admin_guard();
begin
  if not p_approve and char_length(trim(coalesce(p_note, ''))) < 5 then raise exception 'Tell the brand what to change'; end if;
  perform set_config('clipwave.internal', '1', true);
  update public.campaigns
     set status = case when p_approve then 'live' else 'draft' end::public.campaign_status,
         review_note = case when p_approve then null else trim(p_note) end,
         reviewed_at = now(),
         starts_at = case when p_approve then coalesce(starts_at, now()) else starts_at end
   where id = p_campaign and status = 'in_review';
  if not found then raise exception 'That campaign is not waiting for review'; end if;
  insert into public.admin_actions (admin_id, action, target_type, target_id, note)
  values (a, case when p_approve then 'campaign_approved' else 'campaign_changes' end, 'campaign', p_campaign, nullif(trim(p_note), ''));
end $$;

create function public.admin_pause_campaign(p_campaign uuid, p_pause boolean, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare a uuid := public.admin_guard();
begin
  if p_pause and char_length(trim(coalesce(p_note, ''))) < 5 then raise exception 'Say why it is paused'; end if;
  perform set_config('clipwave.internal', '1', true);
  update public.campaigns
     set status = case when p_pause then 'paused' else 'live' end::public.campaign_status,
         admin_paused = p_pause,
         review_note = case when p_pause then trim(p_note) else null end
   where id = p_campaign and (case when p_pause then status = 'live' else admin_paused end);
  if not found then raise exception 'Nothing to change on that campaign'; end if;
  insert into public.admin_actions (admin_id, action, target_type, target_id, note)
  values (a, case when p_pause then 'campaign_paused' else 'campaign_resumed' end, 'campaign', p_campaign, nullif(trim(p_note), ''));
end $$;

create function public.admin_review_brand(p_org uuid, p_verify boolean, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare a uuid := public.admin_guard();
begin
  if not p_verify and char_length(trim(coalesce(p_note, ''))) < 5 then raise exception 'Tell the brand what is missing'; end if;
  update public.organizations
     set verified = p_verify,
         kyb = case when p_verify then 'verified' else 'not_started' end::public.kyb_status,
         kyb_note = case when p_verify then null else trim(p_note) end
   where id = p_org;
  if not found then raise exception 'Brand not found'; end if;
  insert into public.admin_actions (admin_id, action, target_type, target_id, note)
  values (a, case when p_verify then 'brand_verified' else 'brand_declined' end, 'brand', p_org, nullif(trim(p_note), ''));
end $$;

create function public.admin_review_clip(p_submission uuid, p_status public.submission_status, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare a uuid := public.admin_guard();
begin
  if p_status = 'pending' then raise exception 'Pick approve, reject or flag'; end if;
  if p_status in ('rejected', 'flagged') and char_length(trim(coalesce(p_note, ''))) < 5 then raise exception 'Add a short reason'; end if;
  update public.submissions
     set status = p_status,
         reject_reason = case when p_status = 'rejected' then trim(p_note) else null end,
         flag_reason = case when p_status = 'flagged' then trim(p_note) else null end,
         reviewed_at = now()
   where id = p_submission;
  if not found then raise exception 'Clip not found'; end if;
  insert into public.admin_actions (admin_id, action, target_type, target_id, note)
  values (a, 'clip_' || p_status::text, 'clip', p_submission, nullif(trim(p_note), ''));
end $$;

create function public.admin_resolve_dispute(p_dispute uuid, p_uphold boolean, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare a uuid := public.admin_guard(); s uuid;
begin
  if char_length(trim(coalesce(p_note, ''))) < 5 then raise exception 'Explain the decision to the creator'; end if;
  update public.disputes set status = case when p_uphold then 'upheld' else 'denied' end::public.dispute_status,
         resolution = trim(p_note), resolved_by = a, resolved_at = now()
   where id = p_dispute and status = 'open'
  returning submission_id into s;
  if s is null then raise exception 'That appeal is already closed'; end if;
  if p_uphold then
    -- Approve quietly: the dispute notification already tells the creator.
    perform set_config('clipwave.quiet', '1', true);
    update public.submissions set status = 'approved', reject_reason = null, reviewed_at = now() where id = s;
    perform set_config('clipwave.quiet', '', true);
  end if;
  insert into public.admin_actions (admin_id, action, target_type, target_id, note)
  values (a, case when p_uphold then 'dispute_upheld' else 'dispute_denied' end, 'dispute', p_dispute, trim(p_note));
end $$;

create function public.admin_overview() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.admin_guard();
  return json_build_object(
    'campaigns_in_review', (select count(*) from public.campaigns where status = 'in_review'),
    'brands_pending', (select count(*) from public.organizations where not verified and kyb = 'pending'),
    'brands_unverified', (select count(*) from public.organizations where not verified),
    'clips_flagged', (select count(*) from public.submissions where status = 'flagged'),
    'disputes_open', (select count(*) from public.disputes where status = 'open'),
    'campaigns_live', (select count(*) from public.campaigns where status = 'live'),
    'creators', (select count(*) from public.profiles where account_type in ('creator', 'both')),
    'brands', (select count(*) from public.organizations)
  );
end $$;

revoke execute on function public.admin_review_campaign(uuid, boolean, text) from public, anon;
revoke execute on function public.admin_pause_campaign(uuid, boolean, text) from public, anon;
revoke execute on function public.admin_review_brand(uuid, boolean, text) from public, anon;
revoke execute on function public.admin_review_clip(uuid, public.submission_status, text) from public, anon;
revoke execute on function public.admin_resolve_dispute(uuid, boolean, text) from public, anon;
revoke execute on function public.admin_overview() from public, anon;
grant execute on function public.admin_review_campaign(uuid, boolean, text) to authenticated;
grant execute on function public.admin_pause_campaign(uuid, boolean, text) to authenticated;
grant execute on function public.admin_review_brand(uuid, boolean, text) to authenticated;
grant execute on function public.admin_review_clip(uuid, public.submission_status, text) to authenticated;
grant execute on function public.admin_resolve_dispute(uuid, boolean, text) to authenticated;
grant execute on function public.admin_overview() to authenticated;

-- ---------- 7. Telegram linking ----------
-- The app shows a t.me link with this one-time code; the bot webhook finishes the link.
create function public.telegram_link_start() returns text
language plpgsql security definer set search_path = '' as $$
declare code text := encode(extensions.gen_random_bytes(12), 'hex');
begin
  if (select auth.uid()) is null then raise exception 'Sign in first'; end if;
  insert into public.notification_prefs (user_id, telegram_link_code, telegram_link_expires)
  values ((select auth.uid()), code, now() + interval '15 minutes')
  on conflict (user_id) do update set telegram_link_code = excluded.telegram_link_code,
    telegram_link_expires = excluded.telegram_link_expires, updated_at = now();
  return code;
end $$;
revoke execute on function public.telegram_link_start() from public, anon;
grant execute on function public.telegram_link_start() to authenticated;

create function public.telegram_disconnect() returns void
language sql security definer set search_path = '' as $$
  update public.notification_prefs set telegram_chat_id = null, telegram_username = null, updated_at = now()
  where user_id = (select auth.uid());
$$;
revoke execute on function public.telegram_disconnect() from public, anon;
grant execute on function public.telegram_disconnect() to authenticated;

-- Called only by the Telegram webhook (service role).
create function public.telegram_link_finish(p_code text, p_chat bigint, p_username text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  update public.notification_prefs set telegram_chat_id = null, telegram_username = null where telegram_chat_id = p_chat;
  update public.notification_prefs
     set telegram_chat_id = p_chat, telegram_username = p_username, telegram_link_code = null,
         telegram_link_expires = null, telegram = true, updated_at = now()
   where telegram_link_code = p_code and telegram_link_expires > now()
  returning user_id into u;
  if u is null then return null; end if;
  return (select coalesce(display_name, username, 'there') from public.profiles where id = u);
end $$;

create function public.telegram_unlink_chat(p_chat bigint) returns void
language sql security definer set search_path = '' as $$
  update public.notification_prefs set telegram_chat_id = null, telegram_username = null where telegram_chat_id = p_chat;
$$;
revoke execute on function public.telegram_link_finish(text, bigint, text) from public, anon, authenticated;
revoke execute on function public.telegram_unlink_chat(bigint) from public, anon, authenticated;
grant execute on function public.telegram_link_finish(text, bigint, text) to service_role;
grant execute on function public.telegram_unlink_chat(bigint) to service_role;

-- ---------- 8. Delivery (email + Telegram), run by the notify-dispatch edge function ----------
-- Claims undelivered notifications with what the sender needs. Service role only.
create function public.dispatch_claim(p_limit int default 50)
returns table (id uuid, kind text, title text, body text, href text, email text, chat_id bigint,
               send_email boolean, send_telegram boolean)
language plpgsql security definer set search_path = '' as $$
begin
  return query
  with picked as (
    select n.id from public.notifications n
    where (n.email_state = 'pending' or n.telegram_state = 'pending')
    order by n.created_at
    limit p_limit
    for update skip locked
  )
  select n.id, n.kind, n.title, n.body, n.href, u.email::text, np.telegram_chat_id,
         n.email_state = 'pending' and coalesce(np.email, true) and u.email is not null
           and (case n.topic when 'new_campaigns' then coalesce(np.new_campaigns, true)
                             when 'reviews' then coalesce(np.reviews, true)
                             when 'payouts' then coalesce(np.payouts, true) else true end),
         n.telegram_state = 'pending' and coalesce(np.telegram, true) and np.telegram_chat_id is not null
           and (case n.topic when 'new_campaigns' then coalesce(np.new_campaigns, true)
                             when 'reviews' then coalesce(np.reviews, true)
                             when 'payouts' then coalesce(np.payouts, true) else true end)
  from picked
  join public.notifications n on n.id = picked.id
  join auth.users u on u.id = n.user_id
  left join public.notification_prefs np on np.user_id = n.user_id;
end $$;

create function public.dispatch_mark(p_id uuid, p_email text, p_telegram text) returns void
language sql security definer set search_path = '' as $$
  update public.notifications set email_state = p_email, telegram_state = p_telegram where id = p_id;
$$;
revoke execute on function public.dispatch_claim(int) from public, anon, authenticated;
revoke execute on function public.dispatch_mark(uuid, text, text) from public, anon, authenticated;
grant execute on function public.dispatch_claim(int) to service_role;
grant execute on function public.dispatch_mark(uuid, text, text) to service_role;

-- Wake the sender whenever notifications are written. The function only sends what is pending,
-- so calling it is harmless; it needs no secret.
create extension if not exists pg_net with schema extensions;
create function public.kick_dispatch() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://zqvwbxwpxknsgfaarplb.supabase.co/functions/v1/notify-dispatch',
    body := '{}'::jsonb,
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return null;
exception when others then
  return null; -- never block the action that caused the notification
end $$;
revoke execute on function public.kick_dispatch() from public, anon, authenticated;
create trigger kick_dispatch after insert on public.notifications
  for each statement execute function public.kick_dispatch();
