import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from './auth';
import { sql } from './db';
import type {
  Band,
  BandWithSetCount,
  Performance,
  Porch,
  PorchWithSetCount,
  Settings,
  Sponsor,
} from './definitions';
import { slugify } from './format';

// Rules for this file:
// - Every exported write starts with `requireAdmin()`. Server actions can be
//   called from any URL, so the /admin proxy check alone does not protect them.
// - Every write ends with `refreshPublicPages()`. Public pages are statically
//   cached (ISR), and this makes admin edits show up immediately.
// - Dates and times are selected as text so they never shift with timezones.

function refreshPublicPages() {
  revalidatePath('/home', 'layout');
}

// An error whose message is safe and useful to show the admin.
export class UserFacingError extends Error {}

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string })?.code === '23505';
}

// ---------------------------------------------------------------- reads

export async function fetchSettings(): Promise<Settings> {
  const rows = await sql`
    SELECT festival_date::text AS festival_date, contact_name, contact_email,
           facebook_url, band_application_url, poster_year, map_year
    FROM settings WHERE id = 1`;
  if (!rows[0]) throw new Error('Settings row is missing.');
  return rows[0] as Settings;
}

export async function fetchSchedule(): Promise<Performance[]> {
  return (await sql`
    SELECT p.id, p.band_id, p.porch_id,
           p.start_time::text AS start_time, p.end_time::text AS end_time,
           b.name AS band_name, b.pagelink AS band_pagelink,
           po.address AS porch_address, po.note AS porch_note
    FROM performances p
    JOIN bands b ON b.id = p.band_id
    JOIN porches po ON po.id = p.porch_id
    ORDER BY p.start_time, lower(po.address), lower(b.name)`) as Performance[];
}

export async function fetchPerformance(
  id: number
): Promise<Performance | null> {
  const rows = await sql`
    SELECT p.id, p.band_id, p.porch_id,
           p.start_time::text AS start_time, p.end_time::text AS end_time,
           b.name AS band_name, b.pagelink AS band_pagelink,
           po.address AS porch_address, po.note AS porch_note
    FROM performances p
    JOIN bands b ON b.id = p.band_id
    JOIN porches po ON po.id = p.porch_id
    WHERE p.id = ${id}`;
  return (rows[0] as Performance) ?? null;
}

// Bands playing this year, in order of their first set.
export async function fetchLineupBands(): Promise<Band[]> {
  return (await sql`
    SELECT b.id, b.name, b.pagelink, b.imglink, b.bio1, b.website_url
    FROM bands b
    JOIN performances p ON p.band_id = b.id
    GROUP BY b.id
    ORDER BY min(p.start_time), lower(b.name)`) as Band[];
}

export async function fetchBands(): Promise<BandWithSetCount[]> {
  return (await sql`
    SELECT b.id, b.name, b.pagelink, b.imglink, b.bio1, b.website_url,
           count(p.id)::int AS set_count
    FROM bands b
    LEFT JOIN performances p ON p.band_id = b.id
    GROUP BY b.id
    ORDER BY lower(b.name)`) as BandWithSetCount[];
}

export async function fetchBand(id: number): Promise<BandWithSetCount | null> {
  const rows = await sql`
    SELECT b.id, b.name, b.pagelink, b.imglink, b.bio1, b.website_url,
           (SELECT count(*)::int FROM performances p WHERE p.band_id = b.id) AS set_count
    FROM bands b WHERE b.id = ${id}`;
  return (rows[0] as BandWithSetCount) ?? null;
}

export async function fetchBandBySlug(slug: string): Promise<Band | null> {
  const rows = await sql`
    SELECT id, name, pagelink, imglink, bio1, website_url
    FROM bands WHERE pagelink = ${slug}`;
  return (rows[0] as Band) ?? null;
}

export async function fetchPorches(): Promise<PorchWithSetCount[]> {
  return (await sql`
    SELECT po.id, po.address, po.note, count(p.id)::int AS set_count
    FROM porches po
    LEFT JOIN performances p ON p.porch_id = po.id
    GROUP BY po.id
    ORDER BY lower(po.address), lower(po.note)`) as PorchWithSetCount[];
}

export async function fetchPorch(
  id: number
): Promise<PorchWithSetCount | null> {
  const rows = await sql`
    SELECT po.id, po.address, po.note,
           (SELECT count(*)::int FROM performances p WHERE p.porch_id = po.id) AS set_count
    FROM porches po WHERE po.id = ${id}`;
  return (rows[0] as PorchWithSetCount) ?? null;
}

export async function fetchSponsors(
  { activeOnly }: { activeOnly: boolean } = { activeOnly: false }
): Promise<Sponsor[]> {
  return (await sql`
    SELECT id, name, tier, logo_url, website_url, logo_on_white, active
    FROM sponsors
    WHERE ${!activeOnly}::boolean OR active
    ORDER BY CASE tier WHEN 'diamond' THEN 0 WHEN 'platinum' THEN 1
                       WHEN 'gold' THEN 2 ELSE 3 END,
             lower(name)`) as Sponsor[];
}

export async function fetchSponsor(id: number): Promise<Sponsor | null> {
  const rows = await sql`
    SELECT id, name, tier, logo_url, website_url, logo_on_white, active
    FROM sponsors WHERE id = ${id}`;
  return (rows[0] as Sponsor) ?? null;
}

// ---------------------------------------------------------------- writes

export async function updateSettings(
  s: Omit<Settings, 'poster_year' | 'map_year'>
) {
  await requireAdmin();
  await sql`
    UPDATE settings
    SET festival_date = ${s.festival_date}, contact_name = ${s.contact_name},
        contact_email = ${s.contact_email},
        facebook_url = ${s.facebook_url},
        band_application_url = ${s.band_application_url}, updated_at = now()
    WHERE id = 1`;
  refreshPublicPages();
}

// Records whether the poster and map files on the site are this year's.
export async function updatePosterAndMapYears(years: {
  poster_year: number | null;
  map_year: number | null;
}) {
  await requireAdmin();
  await sql`
    UPDATE settings
    SET poster_year = ${years.poster_year}, map_year = ${years.map_year},
        updated_at = now()
    WHERE id = 1`;
  refreshPublicPages();
}

// Yearly rollover: set the new date and clear the schedule. Bands, porches
// and sponsors are kept for reuse.
export async function startNewYear(festivalDate: string) {
  await requireAdmin();
  await sql.transaction([
    sql`DELETE FROM performances`,
    sql`UPDATE settings SET festival_date = ${festivalDate}, updated_at = now() WHERE id = 1`,
  ]);
  refreshPublicPages();
}

type BandInput = Pick<Band, 'name' | 'imglink' | 'bio1' | 'website_url'>;

export async function createBand(b: BandInput): Promise<number> {
  await requireAdmin();
  // URL slug from the name; add -2, -3, ... if it's taken.
  const base = slugify(b.name) || 'band';
  const taken = new Set(
    (
      await sql`SELECT pagelink FROM bands
                WHERE pagelink = ${base} OR pagelink LIKE ${base + '-%'}`
    ).map((r) => r.pagelink as string)
  );
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;

  const rows = await sql`
    INSERT INTO bands (name, pagelink, imglink, bio1, bio2, website_url)
    VALUES (${b.name}, ${slug}, ${b.imglink}, ${b.bio1}, '', ${b.website_url})
    RETURNING id`;
  refreshPublicPages();
  return rows[0].id as number;
}

// The URL slug is kept when a band is renamed, so existing links keep working.
export async function updateBand(id: number, b: BandInput) {
  await requireAdmin();
  await sql`
    UPDATE bands
    SET name = ${b.name}, imglink = ${b.imglink}, bio1 = ${b.bio1},
        website_url = ${b.website_url}
    WHERE id = ${id}`;
  refreshPublicPages();
}

// Also removes the band's sets (ON DELETE CASCADE).
export async function deleteBand(id: number) {
  await requireAdmin();
  await sql`DELETE FROM bands WHERE id = ${id}`;
  refreshPublicPages();
}

type PorchInput = Pick<Porch, 'address' | 'note'>;

export async function createPorch(p: PorchInput): Promise<number> {
  await requireAdmin();
  try {
    const rows = await sql`
      INSERT INTO porches (address, note) VALUES (${p.address}, ${p.note})
      RETURNING id`;
    refreshPublicPages();
    return rows[0].id as number;
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new UserFacingError('That porch is already on the list.');
    }
    throw err;
  }
}

export async function updatePorch(id: number, p: PorchInput) {
  await requireAdmin();
  try {
    await sql`
      UPDATE porches SET address = ${p.address}, note = ${p.note}
      WHERE id = ${id}`;
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new UserFacingError(
        'Another porch already has that address and note.'
      );
    }
    throw err;
  }
  refreshPublicPages();
}

// Also removes sets at this porch (ON DELETE CASCADE).
export async function deletePorch(id: number) {
  await requireAdmin();
  await sql`DELETE FROM porches WHERE id = ${id}`;
  refreshPublicPages();
}

type PerformanceInput = Pick<
  Performance,
  'band_id' | 'porch_id' | 'start_time' | 'end_time'
>;

export async function createPerformance(p: PerformanceInput) {
  await requireAdmin();
  await sql`
    INSERT INTO performances (band_id, porch_id, start_time, end_time)
    VALUES (${p.band_id}, ${p.porch_id}, ${p.start_time}, ${p.end_time})`;
  refreshPublicPages();
}

export async function updatePerformance(id: number, p: PerformanceInput) {
  await requireAdmin();
  await sql`
    UPDATE performances
    SET band_id = ${p.band_id}, porch_id = ${p.porch_id},
        start_time = ${p.start_time}, end_time = ${p.end_time}
    WHERE id = ${id}`;
  refreshPublicPages();
}

export async function deletePerformance(id: number) {
  await requireAdmin();
  await sql`DELETE FROM performances WHERE id = ${id}`;
  refreshPublicPages();
}

type SponsorInput = Omit<Sponsor, 'id'>;

export async function createSponsor(s: SponsorInput) {
  await requireAdmin();
  await sql`
    INSERT INTO sponsors (name, tier, logo_url, website_url, logo_on_white, active)
    VALUES (${s.name}, ${s.tier}, ${s.logo_url}, ${s.website_url},
            ${s.logo_on_white}, ${s.active})`;
  refreshPublicPages();
}

export async function updateSponsor(id: number, s: SponsorInput) {
  await requireAdmin();
  await sql`
    UPDATE sponsors
    SET name = ${s.name}, tier = ${s.tier}, logo_url = ${s.logo_url},
        website_url = ${s.website_url}, logo_on_white = ${s.logo_on_white},
        active = ${s.active}
    WHERE id = ${id}`;
  refreshPublicPages();
}

export async function deleteSponsor(id: number) {
  await requireAdmin();
  await sql`DELETE FROM sponsors WHERE id = ${id}`;
  refreshPublicPages();
}
