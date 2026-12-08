// Ids of the page sections that have a component in src/components/sections/.
// The id is also the URL anchor (#work, #projects, ...).
// To add a section: add its id here, create its component, register it in src/pages/index.astro,
// and list it in src/content/site/site.yaml. See README.md ("Add a new section").
export const sectionIds = ['work', 'showreel', 'projects', 'education', 'side-projects', 'about'] as const;

export type SectionId = (typeof sectionIds)[number];
