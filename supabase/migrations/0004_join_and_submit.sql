-- Joining keeps the campaign's creator count right; platform-run updates can pass the counter guard.

-- Triggers that maintain counters set this flag for the rest of the statement's transaction.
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
  end if;
  return new;
end $$;

create function public.count_campaign_members() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform set_config('clipwave.internal', '1', true);
  if tg_op = 'INSERT' then
    update public.campaigns set creators_count = creators_count + 1 where id = new.campaign_id;
  else
    update public.campaigns set creators_count = greatest(creators_count - 1, 0) where id = old.campaign_id;
  end if;
  perform set_config('clipwave.internal', '', true);
  return null;
end $$;
revoke execute on function public.count_campaign_members() from public, anon, authenticated;

create trigger count_campaign_members after insert or delete on campaign_members
  for each row execute function public.count_campaign_members();

-- A creator can't leave a campaign while they have clips in it (their earnings depend on it).
create policy "leave campaigns without clips" on campaign_members as restrictive for delete to authenticated
  using (not exists (select 1 from submissions s where s.campaign_id = campaign_members.campaign_id and s.clipper_id = campaign_members.clipper_id));
