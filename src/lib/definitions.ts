// Row shapes returned by lib/data.ts. Dates and times are selected as text
// ('2026-05-30', '13:30:00') so no timezone conversion ever happens.

export type Settings = {
  festival_date: string; // YYYY-MM-DD
  contact_name: string;
  contact_email: string;
  facebook_url: string;
  band_application_url: string;
  // Festival year the poster/map files on the site are for (null = not up to
  // date). Only shown publicly when equal to the festival year.
  poster_year: number | null;
  map_year: number | null;
};

export type Band = {
  id: number;
  name: string;
  pagelink: string; // URL slug: /home/about/<pagelink>
  imglink: string; // path under /public, e.g. /bands/samba.png
  bio1: string;
  website_url: string;
};

export type BandWithSetCount = Band & { set_count: number };

export type Porch = {
  id: number;
  address: string;
  note: string; // e.g. "back patio"
};

export type PorchWithSetCount = Porch & { set_count: number };

export type Performance = {
  id: number;
  band_id: number;
  porch_id: number;
  start_time: string; // HH:MM:SS
  end_time: string;
  band_name: string;
  band_pagelink: string;
  porch_address: string;
  porch_note: string;
};

export const SPONSOR_TIERS = ['diamond', 'platinum', 'gold', 'silver'] as const;
export type SponsorTier = (typeof SPONSOR_TIERS)[number];

export type Sponsor = {
  id: number;
  name: string;
  tier: SponsorTier;
  logo_url: string;
  website_url: string;
  logo_on_white: boolean; // false: logo is made for a dark background
  active: boolean;
};
