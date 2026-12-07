// Helpers shared by the Projects section and the project pages (src/pages/projects/[id].astro).
import type { CollectionEntry } from 'astro:content';
import { getSite } from './content';

type Project = CollectionEntry<'projects'>;
type Site = Awaited<ReturnType<typeof getSite>>;
type LinkKey = keyof Site['ui']['links'];

/** Lower `order` first; same order: newest first. */
export const byOrder = (a: Project, b: Project) => a.data.order - b.data.order || b.data.year - a.data.year;

/** A project gets its own page when its file has text below the front matter. */
export const hasPage = (entry: Project) => Boolean(entry.body?.trim());

/** URL of a project's page, e.g. "/projects/wildcard-2/" (the id is the file name). */
export const pageUrl = (entry: Project) => `/projects/${entry.id}/`;

/** Link buttons of a project, in the order they are written in its file. */
export const linksOf = (entry: Project, site: Site) =>
  (Object.entries(entry.data.links) as [LinkKey, string | undefined][])
    .filter((link): link is [LinkKey, string] => Boolean(link[1]))
    .map(([key, url]) => ({ key, url, label: site.ui.links[key] }));

/** ["Role", 2023, "Team of 3"], shown joined by " · ". */
export const metaOf = (entry: Project, site: Site) =>
  [entry.data.role, entry.data.year, entry.data.teamSize && `${site.ui.teamOf} ${entry.data.teamSize}`].filter(
    (part): part is string | number => Boolean(part),
  );
