// Content collections: the single source of truth for every piece of text on the site.
// Each collection maps to one folder in src/content/. See README.md ("Editing content")
// for how to add an entry. Missing or invalid fields fail `npm run build`.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { sectionIds } from './sections';
import { youtubeId } from './lib/youtube';

/** Icons available for About hobbies (shapes in src/components/Icon.astro). */
const hobbyIcons = ['volleyball', 'dice', 'gamepad', 'tv', 'book'] as const;

// ---------- Shared field helpers ----------

/** Month precision date, e.g. "2024-09". Sorts correctly as a plain string. */
const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use the format YYYY-MM, e.g. 2024-09');

/** Year or month precision, e.g. "2021" or "2021-09". Used where only the year is known. */
const yearOrYearMonth = z
  .string()
  .regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'Use the format YYYY or YYYY-MM, e.g. 2021 or 2021-09');

const year = z.number().int().min(1990).max(2100);

/** Non-empty list of short labels, e.g. ["Unity", "C#"]. */
const tags = z.array(z.string().min(1)).min(1);

/** `end` must not come before `start` (YYYY-MM strings compare correctly). */
const endAfterStart = (d: { start: string; end?: string }) => !d.end || d.end >= d.start;
const endAfterStartError = { message: '`end` must be the same as or later than `start`', path: ['end'] };

// ---------- Collections ----------

const profile = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/profile' }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string().min(1),
        title: z.string().min(1),
        tagline: z.string().min(1),
        location: z.string().min(1),
        email: z.email(),
        socials: z.array(z.object({ label: z.string().min(1), url: z.url() })).min(1),
        /** Portrait shown in a round frame in the Hero. Leave out (with photoAlt) to show no photo. */
        photo: image().optional(),
        photoAlt: z.string().min(1).optional(),
      })
      .refine((d) => !d.photo || d.photoAlt, { message: '`photoAlt` is required with `photo`', path: ['photoAlt'] }),
});

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z
      .object({
        role: z.string().min(1),
        company: z.string().min(1),
        location: z.string().min(1),
        start: yearMonth,
        /** Leave out while the role is current: shown as "Present". */
        end: yearMonth.optional(),
        highlights: z.array(z.string().min(1)).min(1).max(5),
        tech: tags,
        logo: image().optional(),
      })
      .refine(endAfterStart, endAfterStartError),
});

/** A YouTube video link in any usual form (watch?v=, youtu.be/, embed/, shorts/). */
const youtubeUrl = z
  .url()
  .refine((url) => youtubeId(url) !== undefined, 'Use a YouTube video link, e.g. https://www.youtube.com/watch?v=...');

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
      title: z.string().min(1),
      summary: z.string().min(1).max(160),
      role: z.string().min(1),
      year,
      teamSize: z.number().int().positive().optional(),
      tech: tags,
      /** One image next to the file. Optional: without image or video the card shows text only. */
      cover: image().optional(),
      coverAlt: z.string().min(1).optional(),
      /** YouTube video played inside the card (it takes the image's place; `cover`, if set, becomes its thumbnail). */
      youtube: youtubeUrl.optional(),
      links: z
        .object({
          steam: z.url().optional(),
          github: z.url().optional(),
          video: z.url().optional(),
          paper: z.url().optional(),
          store: z.url().optional(),
        })
        .default({}),
      award: z.string().min(1).optional(),
      /** Featured projects get a large card; the rest go in the compact list. */
      featured: z.boolean().default(false),
      /** Lower numbers come first. */
      order: z.number().int().default(100),
      })
      .refine((d) => !d.cover || d.coverAlt, { message: '`coverAlt` is required with `cover`', path: ['coverAlt'] }),
});

/** Showreel section: one YouTube video shown large (single file, src/content/showreel/showreel.yaml). */
const showreel = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/showreel' }),
  schema: ({ image }) =>
    z.object({
      /** Name of the video, read by screen readers on the play button and the player. */
      title: z.string().min(1),
      youtube: youtubeUrl,
      /** One line under the video. Leave out to show the video alone. */
      caption: z.string().min(1).max(200).optional(),
      /** Optional local thumbnail (next to the file); without it YouTube's HD thumbnail is used. */
      poster: image().optional(),
    }),
});

const education = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/education' }),
  schema: z
    .object({
      degree: z.string().min(1),
      institution: z.string().min(1),
      start: yearOrYearMonth,
      end: yearOrYearMonth,
      thesis: z.string().min(1).optional(),
      notes: z.string().min(1).optional(),
    })
    .refine(endAfterStart, endAfterStartError),
});

const side = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/side' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      /** Free text so new tools need no code change: "Blender", "Unreal", "Unity", ... */
      tool: z.string().min(1),
      year,
      image: image(),
      imageAlt: z.string().min(1),
      video: z.url().optional(),
      /** Path of a .glb file inside public/, e.g. "/models/lighthouse.glb" (milestone M7). */
      model: z
        .string()
        .regex(/^\/.+\.glb$/, 'Use a path inside public/ ending in .glb, e.g. /models/name.glb')
        .optional(),
    }),
});

/** Certified courses, shown under Projects ("Courses & Certificates"): one file per course. */
const courses = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/courses' }),
  schema: z.object({
    title: z.string().min(1),
    /** Who teaches or certifies it, e.g. "GameDev.tv · Udemy". */
    provider: z.string().min(1),
    year,
    tech: tags,
    /** Public link of the certificate (e.g. https://ude.my/UC-...): a "Certificate" button when present. */
    certificate: z.url().optional(),
    /** Lower comes first. */
    order: z.number().int().default(100),
    /** The projects built during the course, in course order. */
    projects: z
      .array(
        z.object({
          title: z.string().min(1),
          summary: z.string().min(1).max(120, 'Keep the summary to one line (max 120 characters)'),
          github: z.url().optional(),
        }),
      )
      .min(1),
  }),
});

const about = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/about' }),
  schema: z.object({
    skills: z
      .array(z.object({ label: z.string().min(1), items: tags }))
      .min(1),
    /** About: passions shown as small icon tiles next to the bio. `icon` is one of `hobbyIcons` above. */
    hobbies: z
      .array(
        z.object({
          label: z.string().min(1),
          icon: z.enum(hobbyIcons),
          /** Optional: the tile becomes a link (e.g. a playable build); `hint` is its small call to action. */
          link: z.object({ url: z.url(), hint: z.string().min(1) }).optional(),
        }),
      )
      .default([]),
  }),
});

/** Site-wide settings: section order and menu labels, plus small interface texts. */
const site = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/site' }),
  schema: z.object({
    /** Page and menu order. The Hero always comes first and is not listed. */
    sections: z
      .array(
        z.object({
          id: z.enum(sectionIds),
          /** Text of the menu link (short). */
          label: z.string().min(1),
          /** Title shown on the page, when it differs from the menu text, e.g. "Work Experience". */
          title: z.string().min(1).optional(),
          /** Set to true to hide the section from the page and the menu without deleting content. */
          hidden: z.boolean().default(false),
        }),
      )
      .min(1)
      .refine((list) => new Set(list.map((s) => s.id)).size === list.length, 'Each section id can appear only once'),
    /** Interface texts used by the layout and the sections (never content). */
    ui: z.object({
      skipLink: z.string().min(1),
      navLabel: z.string().min(1),
      backToTop: z.string().min(1),
      footerNote: z.string().min(1),
      /** Hero: accessible name of the contact links list. */
      contactLabel: z.string().min(1),
      /** Work: shown instead of the end date while a role is current. */
      present: z.string().min(1),
      /** Accessible name of every technology tag list. */
      techLabel: z.string().min(1),
      /** Projects: "Team of" + teamSize, e.g. "Team of 3". */
      teamOf: z.string().min(1),
      /** Projects: title above the compact list of non-featured projects. */
      moreProjects: z.string().min(1),
      /** Projects: title of the certified courses block (src/content/courses). */
      courses: z.string().min(1),
      /** Courses: text of the certificate button. */
      certificate: z.string().min(1),
      /** Projects: text of each link button, one per key of `links` in a project file. */
      links: z.object({
        steam: z.string().min(1),
        github: z.string().min(1),
        video: z.string().min(1),
        paper: z.string().min(1),
        store: z.string().min(1),
      }),
      /** Education: label before the thesis title. */
      thesis: z.string().min(1),
      /** Side Projects: text of the video link. */
      watchVideo: z.string().min(1),
      /** Projects: accessible name of the play button on a card video, followed by the project title. */
      playVideo: z.string().min(1),
      /** About: title above the hobby tiles. */
      hobbies: z.string().min(1),
      /** Hero: title above the skill groups (they live in src/content/about/about.md). */
      skills: z.string().min(1),
      /** Screen reader note added to links that open in a new tab. */
      newTab: z.string().min(1),
      /** End-of-page message, shown once per page load at the bottom (src/components/FireMeter.astro). */
      finale: z.object({
        title: z.string().min(1),
        text: z.string().min(1),
        /** Text of the email link in the message. */
        contact: z.string().min(1),
        /** Accessible name of the close button. */
        dismiss: z.string().min(1),
      }),
    }),
  }),
});

export const collections = { profile, work, showreel, projects, education, side, courses, about, site };
