-- Demo data matching the app's mock campaigns. Brands and campaigns are invented.
-- Safe to re-run: existing rows with the same slug are left alone.

insert into organizations (slug, name, verified, hue, about, website, telegram_name, telegram_members, created_at)
select slug, name, verified, hue,
  name || ' runs clipping campaigns on Clipwave to reach Nigerian audiences on TikTok, Instagram and YouTube. Creators are paid in naira for real, verified views.',
  case when verified then replace(slug, '-', '') || '.ng' end,
  name || ' Clippers',
  800 + ((hue * 37) % 4200),
  since::timestamptz
from (values
  ('lagos-sound-co',   'Lagos Sound Co.',  true,  280, '2025-01-15'),
  ('ember-pictures',   'Ember Pictures',   true,   20, '2026-06-15'),
  ('kudi',             'Kudi',             false, 150, '2025-11-15'),
  ('gidi-laughs',      'Gidi Laughs',      true,   45, '2026-04-15'),
  ('pitchside-ng',     'Pitchside NG',     false, 120, '2025-09-15'),
  ('honest-talk',      'Honest Talk',      true,  200, '2026-02-15'),
  ('chop-life-media',  'Chop Life Media',  false,  10, '2025-07-15'),
  ('naijaplay',        'NaijaPlay',        true,  300, '2026-12-01')
) as v(slug, name, verified, hue, since)
on conflict (slug) do nothing;

insert into campaigns (slug, org_id, title, category, format, status, rate_kind, rate_min_kobo, rate_max_kobo,
  min_views_to_pay, fast_review, budget_kobo, paid_kobo, creators_count, views_total, platforms, thumb, created_at, starts_at)
select v.slug, o.id, v.title, v.category, v.format, 'live', v.rate_kind::rate_kind, v.rmin::bigint * 100, v.rmax::bigint * 100,
  v.min_views, v.fast, v.budget::bigint * 100, v.paid::bigint * 100, v.creators,
  -- rough views implied by spend at the campaign's base rate
  (v.paid::numeric / v.rmin * 1000)::bigint,
  v.platforms::platform[], v.thumb, now() - make_interval(days => v.days), now() - make_interval(days => v.days)
from (values
  ('afrobeats-summer-drop',     'lagos-sound-co',  'Afrobeats Summer Drop — clip the hook',     'Music',         null,  'fixed',      1500, null, 1000, true,  25000000, 9800000,  412,  6, '{tiktok,instagram,youtube}',  array['#2a1446','#7c3aed']),
  ('nollywood-trailer-cuts',    'ember-pictures',  'Nollywood Trailer Cuts: "Ojuju Road"',      'Film',          null,  'range',       800, 2000, 1000, true,  12000000, 8400000,  233, 21, '{tiktok,instagram,youtube,x}', array['#3b1414','#b45309']),
  ('fintech-app-ugc',           'kudi',            'Kudi App — silent UGC slideshows',          'Finance',       'ugc', 'fixed',      3000, null, 1500, false,  3000000,  420000,   49, 35, '{tiktok,instagram}',          array['#0f2b22','#10b981']),
  ('comedy-skits-weekly',       'gidi-laughs',     'Weekly Comedy Skits Clipping',              'Entertainment', null,  'by_country', 1000, 2500, 1000, true,   8000000, 2000000,  131, 14, '{tiktok,youtube,facebook}',   array['#3a2a0a','#f59e0b']),
  ('super-eagles-highlights',   'pitchside-ng',    'Match-day reactions & highlights',          'Sports',        null,  'fixed',      1200, null,  500, false,  6000000, 5100000,  269,  9, '{tiktok,x,youtube}',          array['#0b2a12','#16a34a']),
  ('podcast-clips-honest-talk', 'honest-talk',     'Honest Talk Podcast — viral clips',         'Podcast',       null,  'fixed',      1000, null, 1000, false, 15000000, 13600000, 414, 48, '{tiktok,instagram,youtube}',  array['#0c1f33','#2563eb']),
  ('street-food-tour',          'chop-life-media', 'Street Food Tour Lagos — shorts',           'Lifestyle',     'ugc', 'range',       600, 1200, 1000, true,   2500000,   60000,   18,  3, '{tiktok,instagram}',          array['#3a140c','#ef4444']),
  ('gaming-free-fire',          'naijaplay',       'Free Fire Tournament Clips',                'Gaming',        null,  'fixed',      2000, null, 1000, false,  5000000,  800000,   74, 28, '{tiktok,youtube,x}',          array['#2a0b33','#c026d3'])
) as v(slug, org_slug, title, category, format, rate_kind, rmin, rmax, min_views, fast, budget, paid, creators, days, platforms, thumb)
join organizations o on o.slug = v.org_slug
on conflict (slug) do nothing;
