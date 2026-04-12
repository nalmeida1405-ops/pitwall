-- ================================================================
-- Pitwall — Seed: Seasons & Teams (2025)
-- ================================================================

-- Seasons
insert into public.seasons (year, is_current) values
  (2025, true)
on conflict (year) do update set is_current = excluded.is_current;

-- 2025 F1 Teams with official colours
insert into public.teams (team_name, slug, team_colour) values
  ('McLaren',              'mclaren',               '#FF8000'),
  ('Ferrari',              'ferrari',               '#E8002D'),
  ('Red Bull Racing',      'red-bull-racing',       '#3671C6'),
  ('Mercedes',             'mercedes',              '#27F4D2'),
  ('Aston Martin',         'aston-martin',          '#229971'),
  ('Alpine',               'alpine',                '#0093CC'),
  ('Haas F1 Team',         'haas',                  '#B6BABD'),
  ('RB',                   'rb',                    '#6692FF'),
  ('Williams',             'williams',              '#64C4FF'),
  ('Kick Sauber',          'kick-sauber',           '#52E252')
on conflict (team_name) do update set
  slug = excluded.slug,
  team_colour = excluded.team_colour,
  updated_at = now();
