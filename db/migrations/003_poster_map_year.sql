-- 003: Which festival year the poster and map files on the site are for.
-- The public site only shows them when this matches the festival year, so
-- starting a new year hides last year's poster and map ("coming soon") until
-- new ones are added. NULL means "not up to date".

ALTER TABLE settings ADD COLUMN poster_year integer;
ALTER TABLE settings ADD COLUMN map_year integer;

-- The files currently in /public are the 2026 versions.
UPDATE settings SET poster_year = 2026, map_year = 2026 WHERE id = 1;
