'use server';

import { redirect, unstable_rethrow } from 'next/navigation';
import * as data from '@/lib/data';
import { SPONSOR_TIERS, type SponsorTier } from '@/lib/definitions';

// Server actions behind the admin forms. Each one validates input, calls
// lib/data.ts (which enforces login via requireAdmin), then redirects back to
// a list page with ?saved=<message>, or returns errors for the form to show.

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>; // what was submitted, to refill the form
};

function readValues(formData: FormData, names: string[]) {
  const values: Record<string, string> = {};
  for (const name of names) {
    values[name] = (formData.get(name)?.toString() ?? '').trim();
  }
  return values;
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isWebLink = (v: string) => /^https?:\/\/\S+\.\S+$/.test(v);
const isSiteLink = (v: string) => v.startsWith('/') || isWebLink(v);
const isImagePath = (v: string) => /^\/\S+\.(png|jpe?g|webp|gif|svg)$/i.test(v);
const isTime = (v: string) => /^\d{2}:\d{2}$/.test(v);
function isDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

const LINK_ERROR = 'Enter a full web address starting with https://';
const IMAGE_ERROR =
  'Enter a photo path like /bands/name.png (photo uploads are coming soon).';

function done(path: string, message: string): never {
  redirect(`${path}?saved=${encodeURIComponent(message)}`);
}

// Runs a save and turns failures into a message on the form. Redirects
// (including requireAdmin's redirect to login) are re-thrown untouched.
async function attempt(
  values: Record<string, string>,
  save: () => Promise<void>
): Promise<FormState | null> {
  try {
    await save();
    return null;
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof data.UserFacingError) {
      return { error: err.message, values };
    }
    console.error('Admin save failed:', err);
    return {
      error: 'Something went wrong while saving. Please try again.',
      values,
    };
  }
}

// ------------------------------------------------------------- festival

export async function saveSettings(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, [
    'festival_date',
    'contact_name',
    'contact_email',
    'facebook_url',
    'band_application_url',
  ]);
  const fieldErrors: Record<string, string> = {};
  if (!isDate(v.festival_date)) fieldErrors.festival_date = 'Pick a date.';
  if (v.contact_email && !isEmail(v.contact_email)) {
    fieldErrors.contact_email = 'Enter an email address like name@example.com';
  }
  if (v.facebook_url && !isWebLink(v.facebook_url)) {
    fieldErrors.facebook_url = LINK_ERROR;
  }
  if (v.band_application_url && !isWebLink(v.band_application_url)) {
    fieldErrors.band_application_url = LINK_ERROR;
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: v };

  const failed = await attempt(v, () =>
    data.updateSettings({
      festival_date: v.festival_date,
      contact_name: v.contact_name,
      contact_email: v.contact_email,
      facebook_url: v.facebook_url,
      band_application_url: v.band_application_url,
    })
  );
  if (failed) return failed;
  done('/admin/festival', 'Festival details saved.');
}

// Checkboxes: "the {year} poster/map has been added". Checked records the
// current festival year; unchecked clears it (shown as "coming soon").
export async function savePosterAndMap(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, ['poster_ready', 'map_ready']);
  const failed = await attempt(v, async () => {
    const year = Number((await data.fetchSettings()).festival_date.slice(0, 4));
    await data.updatePosterAndMapYears({
      poster_year: v.poster_ready === 'on' ? year : null,
      map_year: v.map_ready === 'on' ? year : null,
    });
  });
  if (failed) return failed;
  done('/admin/festival', 'Poster and map status saved.');
}

export async function startNewYear(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, ['new_festival_date', 'confirm']);
  const fieldErrors: Record<string, string> = {};
  if (!isDate(v.new_festival_date)) {
    fieldErrors.new_festival_date = 'Pick the date of the new festival.';
  }
  if (v.confirm !== 'on') {
    fieldErrors.confirm = 'Check this box to confirm.';
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: v };

  const failed = await attempt(v, () => data.startNewYear(v.new_festival_date));
  if (failed) return failed;
  done('/admin', 'New festival year started. The schedule is now empty.');
}

// ---------------------------------------------------------------- bands

export async function saveBand(
  id: number | null,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, ['name', 'bio1', 'imglink', 'website_url']);
  const fieldErrors: Record<string, string> = {};
  if (!v.name) fieldErrors.name = 'Enter the band name.';
  if (v.imglink && !isImagePath(v.imglink)) fieldErrors.imglink = IMAGE_ERROR;
  if (v.website_url && !isWebLink(v.website_url)) {
    fieldErrors.website_url = LINK_ERROR;
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: v };

  const band = {
    name: v.name,
    bio1: v.bio1,
    imglink: v.imglink,
    website_url: v.website_url,
  };
  const failed = await attempt(v, async () => {
    if (id === null) await data.createBand(band);
    else await data.updateBand(id, band);
  });
  if (failed) return failed;
  done('/admin/bands', `Saved “${v.name}”.`);
}

export async function deleteBand(id: number, name: string) {
  await data.deleteBand(id);
  done('/admin/bands', `Deleted “${name}”.`);
}

// -------------------------------------------------------------- porches

export async function savePorch(
  id: number | null,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, ['address', 'note']);
  if (!v.address) {
    return { fieldErrors: { address: 'Enter the address.' }, values: v };
  }

  const failed = await attempt(v, async () => {
    if (id === null)
      await data.createPorch(v as { address: string; note: string });
    else await data.updatePorch(id, v as { address: string; note: string });
  });
  if (failed) return failed;
  done('/admin/porches', `Saved “${v.address}”.`);
}

export async function deletePorch(id: number, address: string) {
  await data.deletePorch(id);
  done('/admin/porches', `Deleted “${address}”.`);
}

// ------------------------------------------------------------- schedule

export async function savePerformance(
  id: number | null,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, [
    'band_id',
    'porch_id',
    'start_time',
    'end_time',
  ]);
  const fieldErrors: Record<string, string> = {};
  if (!v.band_id) fieldErrors.band_id = 'Choose a band.';
  if (!v.porch_id) fieldErrors.porch_id = 'Choose a porch.';
  if (!isTime(v.start_time)) fieldErrors.start_time = 'Enter a start time.';
  if (!isTime(v.end_time)) fieldErrors.end_time = 'Enter an end time.';
  if (
    !fieldErrors.start_time &&
    !fieldErrors.end_time &&
    v.end_time <= v.start_time
  ) {
    fieldErrors.end_time = 'The set must end after it starts.';
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: v };

  const performance = {
    band_id: Number(v.band_id),
    porch_id: Number(v.porch_id),
    start_time: v.start_time,
    end_time: v.end_time,
  };
  const failed = await attempt(v, async () => {
    if (id === null) await data.createPerformance(performance);
    else await data.updatePerformance(id, performance);
  });
  if (failed) return failed;
  done('/admin/schedule', id === null ? 'Set added.' : 'Set updated.');
}

export async function deletePerformance(id: number) {
  await data.deletePerformance(id);
  done('/admin/schedule', 'Set removed.');
}

// ------------------------------------------------------------- sponsors

export async function saveSponsor(
  id: number | null,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = readValues(formData, [
    'name',
    'tier',
    'logo_url',
    'website_url',
    'logo_on_white',
    'active',
  ]);
  const fieldErrors: Record<string, string> = {};
  if (!v.name) fieldErrors.name = 'Enter the sponsor name.';
  if (!SPONSOR_TIERS.includes(v.tier as SponsorTier)) {
    fieldErrors.tier = 'Choose a level.';
  }
  if (v.logo_url && !isImagePath(v.logo_url)) {
    fieldErrors.logo_url =
      'Enter a logo path like /Sponsors/name.png (logo uploads are coming soon).';
  }
  if (v.website_url && !isSiteLink(v.website_url)) {
    fieldErrors.website_url = LINK_ERROR;
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: v };

  const sponsor = {
    name: v.name,
    tier: v.tier as SponsorTier,
    logo_url: v.logo_url,
    website_url: v.website_url,
    logo_on_white: v.logo_on_white === 'on',
    active: v.active === 'on',
  };
  const failed = await attempt(v, async () => {
    if (id === null) await data.createSponsor(sponsor);
    else await data.updateSponsor(id, sponsor);
  });
  if (failed) return failed;
  done('/admin/sponsors', `Saved “${v.name}”.`);
}

export async function deleteSponsor(id: number, name: string) {
  await data.deleteSponsor(id);
  done('/admin/sponsors', `Deleted “${name}”.`);
}
