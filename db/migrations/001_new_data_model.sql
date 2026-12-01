-- 001: New data model for the self-serve admin.
--
-- Additive only: creates new tables and copies data into them. The old
-- `schedule` table and old `bands` columns are left untouched so the previous
-- deployment keeps working; a later migration removes them.
--
-- Runs inside a single transaction (see scripts/migrate.mjs); any error,
-- including the verification at the bottom, rolls everything back.

-- Festival-wide settings. Exactly one row (id = 1).
CREATE TABLE settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  festival_date date NOT NULL,
  contact_email text NOT NULL DEFAULT '',
  facebook_url text NOT NULL DEFAULT '',
  band_application_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO settings (festival_date, contact_email, facebook_url, band_application_url)
VALUES (
  '2026-05-30',
  'brian_young3@yahoo.com',
  'https://www.facebook.com/BGPorchFest',
  'https://docs.google.com/forms/d/e/1FAIpQLSeumjFigLLXeVeLPkxTlj-It2ggyuXrvk6IXQInXRjve0YTnQ/viewform?pli=1'
);

-- Bands stay a reusable library. pagelink is the URL slug and must be unique.
-- The original table was created without a primary key (ids are already
-- unique identity values), which the foreign keys below require.
ALTER TABLE bands ADD PRIMARY KEY (id);
ALTER TABLE bands ADD COLUMN website_url text NOT NULL DEFAULT '';
ALTER TABLE bands ADD CONSTRAINT bands_pagelink_unique UNIQUE (pagelink);

-- Porches (performance locations), picked from a dropdown in the admin.
-- "221 Eberly Ave (back alley garage)" becomes address + note.
CREATE TABLE porches (
  id serial PRIMARY KEY,
  address text NOT NULL,
  note text NOT NULL DEFAULT '',
  UNIQUE (address, note)
);

CREATE TEMP TABLE porch_split ON COMMIT DROP AS
SELECT DISTINCT
  location,
  trim(regexp_replace(location, '\s*\(([^()]*)\)\s*$', '')) AS address,
  coalesce((regexp_match(location, '\(([^()]*)\)\s*$'))[1], '') AS note
FROM schedule;

INSERT INTO porches (address, note)
SELECT DISTINCT address, note FROM porch_split;

-- The schedule, linked by id. Times only; the date comes from settings.
CREATE TABLE performances (
  id serial PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands (id) ON DELETE CASCADE,
  porch_id integer NOT NULL REFERENCES porches (id) ON DELETE CASCADE,
  start_time time NOT NULL,
  end_time time NOT NULL,
  CHECK (end_time > start_time)
);

-- Match schedule rows to bands by pagelink (names don't always match).
INSERT INTO performances (band_id, porch_id, start_time, end_time)
SELECT b.id, p.id, s.starttime::time, s.endtime::time
FROM schedule s
JOIN bands b ON b.pagelink = s.pagelink
JOIN porch_split ps ON ps.location = s.location
JOIN porches p ON p.address = ps.address AND p.note = ps.note;

-- Sponsors, previously hardcoded in SponsorTiles.tsx. Silver sponsors are
-- shown as names only (no logo). Inactive rows were commented out in the code.
CREATE TABLE sponsors (
  id serial PRIMARY KEY,
  name text NOT NULL,
  tier text NOT NULL CHECK (tier IN ('diamond', 'platinum', 'gold', 'silver')),
  logo_url text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  -- false for logos designed for a dark background (shown directly on the
  -- site's dark blue instead of on a white tile)
  logo_on_white boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true
);

INSERT INTO sponsors (name, tier, logo_url, website_url, logo_on_white, active) VALUES
  ('Visit BG', 'diamond', '/Sponsors/visit-bg.png', 'https://visitbgohio.org/', false, true),
  ('For Keeps', 'platinum', '/Sponsors/for-keeps.jpeg', 'https://www.forkeepsgifts.com/', true, true),
  ('Grounds For Thought', 'platinum', '/Sponsors/grounds-for-thought.png', 'https://www.groundsforthought.com/', false, true),
  ('Newlove Realty', 'platinum', '/Sponsors/newlove.png', 'https://www.newloverealty.com/', true, true),
  ('Jeff Dennis', 'gold', '/Sponsors/jeff-dennis.jpeg', 'https://www.votejeffdennis.com/', true, true),
  ('Tom Gorman', 'gold', '/bands/tomgorman.png', '/home/about/tomgorman', false, true),
  ('Brewing Green', 'gold', '/Sponsors/brewing-green.png', 'https://brewinggreenohio.com/', false, true),
  ('Rotary', 'gold', '/Sponsors/rotary.png', 'https://www.rotarybg.org/', true, true),
  ('Pisanellos Pizza', 'gold', '/Sponsors/pisanellos.png', 'https://www.pisanellos.com/', true, true),
  ('Civista Bank', 'gold', '/Sponsors/civista-bank.png', 'https://www.civista.bank/locations/bowling-green', true, true),
  ('Juniper Brewing Co.', 'gold', '/Sponsors/juniper.png', 'https://www.juniperbrew.com/', false, false),
  ('BGSU College of Musical Arts', 'gold', '/Sponsors/bgsu-musical-arts.png', 'https://www.bgsu.edu/musical-arts.html', true, false),
  ('Pagliais Pizza', 'gold', '/Sponsors/pagliais.png', 'https://www.pagliaisbg.com/', true, false),
  ('Amy Karlovek', 'silver', '', '', true, true),
  ('Arlyn''s Good Beer', 'silver', '', '', true, true),
  ('BGAC', 'silver', '', '', true, true),
  ('BG Pedal Co.', 'silver', '', '', true, true),
  ('BGSU Music', 'silver', '', '', true, true),
  ('Bob Midden', 'silver', '', '', true, true),
  ('Dunn Funeral', 'silver', '', '', true, true),
  ('Home Depot', 'silver', '', '', true, true),
  ('Howard''s Club H', 'silver', '', '', true, true),
  ('Jim Palmer Excavating', 'silver', '', '', true, true),
  ('Juniper Brewing Co.', 'silver', '', '', true, true),
  ('Pete & Kristi', 'silver', '', '', true, true),
  ('Snook''s Dream Cars', 'silver', '', '', true, true),
  ('Wilson-Myers House', 'silver', '', '', true, true),
  ('Wood County Insurance', 'silver', '', '', true, true),
  ('Ziggy''s', 'silver', '', '', true, true);

-- Verify nothing was lost: every old schedule row must have been copied.
DO $$
DECLARE
  old_count integer;
  new_count integer;
BEGIN
  SELECT count(*) INTO old_count FROM schedule;
  SELECT count(*) INTO new_count FROM performances;
  IF old_count <> new_count THEN
    RAISE EXCEPTION 'Copied % of % schedule rows; rolling back.', new_count, old_count;
  END IF;
END $$;
