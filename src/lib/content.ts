// Helpers for the single-entry collections, with a clear error when the file is missing.
import { getEntry } from 'astro:content';

export async function getProfile() {
  const entry = await getEntry('profile', 'profile');
  if (!entry) throw new Error('Missing src/content/profile/profile.yaml');
  return entry.data;
}

export async function getSite() {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('Missing src/content/site/site.yaml');
  return entry.data;
}

export async function getShowreel() {
  const entry = await getEntry('showreel', 'showreel');
  if (!entry) throw new Error('Missing src/content/showreel/showreel.yaml');
  return entry.data;
}

/** Sections to show, in order, without the hidden ones. */
export async function getVisibleSections() {
  const site = await getSite();
  return site.sections.filter((section) => !section.hidden);
}
