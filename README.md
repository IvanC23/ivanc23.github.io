# ivanc23.github.io

Personal portfolio of Ivan Crusco. Static site built with [Astro](https://docs.astro.build), deployed to GitHub Pages.

## Commands

| Command            | Action                                         |
| :----------------- | :--------------------------------------------- |
| `npm ci`           | Install dependencies                           |
| `npm run dev`      | Start the dev server at `localhost:4321`       |
| `npx astro check`  | Type check and validate all content            |
| `npm run build`    | Build the site to `./dist/`                    |
| `npm run preview`  | Preview the build locally                      |

## Update the site, step by step

1. **Start from `dev`**: check out `dev`, pull, create a branch `feature/<what>` (e.g. `feature/new-job`).
2. **Edit the content** in `src/content/` (see [Editing content](#editing-content) and the recipes below).
3. **Look at it**: `npm run dev` and open `localhost:4321`.
4. **Check it**: `npx astro check` (and `npm run build` for larger changes). An error names the file and the field.
5. **Commit and push** the branch, open a pull request into `dev`, wait for the green **PR check**, merge.
6. **Publish**: open a pull request `dev` → `main` and merge it. About two minutes later the site is online;
   reload it with Ctrl+F5. Several changes can wait in `dev` and go out together.

`main` is protected (ruleset `protect-main`): it only accepts pull requests, no direct pushes or deletion.

### Recipes

| I want to…                       | Do this                                                                                       |
| :------------------------------- | :-------------------------------------------------------------------------------------------- |
| Add a new job                    | Copy `work/infinity-reply.md`, rename, edit. Give the previous job an `end:` date.            |
| Add a project                    | Copy a file in `projects/`, rename, edit; image next to it. `featured: true` for a large card. |
| Promote / demote a project       | Set `featured: true` / `false`; change `order` to move it.                                   |
| Change the showreel video        | `showreel/showreel.yaml`: replace the `youtube` link (and `title`, `caption` if needed).     |
| Add a video to a project         | Upload it to YouTube (also "unlisted"), add `youtube: <link>` to the project file.            |
| Add a course or a course project | Edit or copy a file in `courses/`; add a `{ title, summary, github }` line to `projects`.     |
| Add a Blender render / experiment | Copy a file in `side/`, put the image (JPG, < 2 MB) next to it.                              |
| Change email, title, socials     | `profile/profile.yaml`.                                                                       |
| Change bio, skills, hobbies      | `about/about.md`.                                                                             |
| Hide a section or reorder it     | `site/site.yaml` (`hidden: true`, or move it in the list).                                    |
| Change a button or label text    | `site/site.yaml` under `ui`.                                                                   |
| Change the end-of-page message   | `site/site.yaml` under `ui.finale` (title, text, email link text, close button name).          |

## Deploy

- Work on a `feature/*` branch from `dev`, open a pull request into `dev`. Every pull request into `dev` or
  `main` runs the **PR check** workflow (`npm ci`, `npx astro check`, `npm run build`); merge only when it is green.
- **Merging `dev` into `main` publishes the site**: the **Deploy to GitHub Pages** workflow builds it and
  puts it online at https://ivanc23.github.io in a couple of minutes. It can also be re-run by hand:
  Actions tab → *Deploy to GitHub Pages* → *Run workflow* (branch `main`).
- Watch the runs in the repository's **Actions** tab, or on the pull request under *Checks*.
  A red deploy leaves the previous version of the site online.
- The Node version for CI and deploy is read from `.nvmrc`: change it only there.
- Settings → Pages → Source must stay on **GitHub Actions**.

## Editing content

All text on the site lives in `src/content/`. Code never needs to change to add or edit an entry.
The fields of every collection are defined (with comments) in `src/content.config.ts`.
If a required field is missing or wrong, `npx astro check` and `npm run build` fail with a message that
names the file and the field.

| Folder                 | What it is                                          | One entry =                               |
| :--------------------- | :-------------------------------------------------- | :---------------------------------------- |
| `profile/profile.yaml` | Name, title, contacts, photo (Hero)                 | single file + the photo next to it        |
| `work/`                | Jobs, newest first                                  | one `.md` file                            |
| `showreel/showreel.yaml` | Showreel: one YouTube video shown large           | single file, edit in place                |
| `projects/`            | Projects (featured + others)                        | one `.md` file (+ optional image)         |
| `education/`           | Degrees, thesis, awards                             | one `.md` file                            |
| `courses/`             | Certified courses and their projects (in Projects)  | one `.md` file per course                 |
| `side/`                | Playground: Blender and other experiments           | one `.md` file + its image                |
| `about/about.md`       | Bio + hobbies (About), skill groups (Hero)          | single file, edit in place                |
| `site/site.yaml`       | Section order, menu labels, small interface texts   | single file, edit in place                |

### Reorder, rename or hide a section

Edit `src/content/site/site.yaml`: the order of the list is the order on the page and in the menu,
`label` is the menu text and the title (add `title` for a longer one on the page, e.g. "Work Experience"), `hidden: true` hides a section without deleting its content.

### Add an entry in three steps

1. Copy an existing file in the same folder and rename it (the file name becomes the entry id,
   use lowercase-with-dashes, e.g. `paradox.md`).
2. Put its image, if any, **next to the `.md` file** and point to it with a relative path,
   e.g. `cover: ./paradox.jpg`. Keep images under 2 MB. Always fill the matching `...Alt` text.
3. Edit the fields between the `---` lines and the text below them. Run `npx astro check`.

Conventions:

- Work dates are `YYYY-MM` (e.g. `2024-09`). Leave `end` out of a work entry while the role is current.
  Education dates may also be just the year, in quotes (e.g. `"2021"`).
- Projects: `featured: true` gives it a large card (one per row); the others go in the compact
  "More projects" list. `order` sorts both (lower first, then newest).
- A featured card has one of three looks, chosen by the fields you fill:
  - `youtube: https://www.youtube.com/watch?v=...` → the video plays inside the card (YouTube loads only
    when the visitor presses play). An optional `cover` becomes its thumbnail, otherwise YouTube's is used.
  - `cover: ./name.jpg` + `coverAlt` → title and details on the left with the image under them, filling
    the space down to the bottom of the card; description, tags and links on the right. Any size works:
    landscape images fill the space (edges may be cropped), portrait or square ones (phone screenshots)
    are shown whole over a blurred copy of themselves.
  - neither → text only (title and details on the left, description on the right).
- `summary` (max 160 characters) is always shown; the text below the `---` is shown in full inside the
  featured card, under the summary: keep it to a few lines. The compact list shows only the summary.
- Showreel (`showreel/showreel.yaml`, section between Work and Projects): `title` (name of the video, read
  by screen readers), `youtube` (any YouTube link form), optional `caption` (one line under the video,
  max 200 characters). The thumbnail is YouTube's HD one, fetched at build time (the 480 px one if the video
  was not uploaded in HD); for your own image add `poster: ./name.jpg` next to the file. The video loads only
  when the visitor presses play. Hide the section with `hidden: true` in `site/site.yaml`.
- Courses (folder `courses/`, block "Courses & Certificates" at the end of Projects): one file per course
  with `title`, `provider`, `year`, `tech`, `order` (lower first) and `projects`, a list of
  `{ title, summary, github }` in course order (summary max 120 characters, one line), shown as numbered
  tiles that link to GitHub. The text below the `---` is a one-line description of the course.
  `certificate: https://ude.my/UC-...` adds a "Certificate" button; leave it out to hide it.
- Work and Education: the text below the `---` is shown under the entry. Playground (folder `side/`): it is a private note,
  not shown (the grid shows image, title, tool, year and the video link).
- Text that contains `: ` (colon + space), e.g. a summary like `Master's thesis: a technique...`, must be
  wrapped in double quotes, otherwise the build stops with "Nested mappings are not allowed".
- Images: renders and screenshots exported as large PNGs (often 2-4 MB) should be saved as JPG
  (about 1600 px wide) before adding them; the site serves resized WebP copies automatically.
- Lists written as `[a, b, c]`: put quotes around any item that contains a comma,
  e.g. `["Git (Fork, SourceTree)", Rider]`, otherwise it is split in two.
- Socials in `profile.yaml`: labels `GitHub` and `LinkedIn` get their icon, any other label a generic link icon.
- Hero photo: `photo: ./name.jpg` (next to `profile.yaml`) plus `photoAlt`. It is cropped to a circle and
  zoomed on the face, so a portrait with the face in the upper middle works best. Delete both lines to hide it.
- Skills: groups in `about/about.md` (`skills:`), shown in the Hero under the contact buttons.
- Hobbies: `hobbies:` in `about/about.md`, one line each with a `label` and an `icon`, shown as small tiles
  next to the bio (title "Outside work", `ui.hobbies` in `site.yaml`). Available icons: `volleyball`,
  `dice`, `gamepad`, `tv`, `book`; a new one needs its shape in `src/components/Icon.astro` and its name
  in `hobbyIcons` in `src/content.config.ts`. Delete the list to show the bio alone.
  A hobby can also be a link: add `link: { url: "https://...", hint: Press start }` (the hint is the small
  text on the tile). The Video games tile uses it to open the playable portfolio (/portfolio/).
- Interface words (Present, Play video, Skills, link button texts, ...) are in `site/site.yaml` under `ui`.
- Videos are links (YouTube/Vimeo), never committed files.
- Markdown stays plain: no MDX, no components inside content files.

### Add a new section

1. Content: create `src/content/<name>/` with one file, and add a collection for it in
   `src/content.config.ts` (copy a similar one, then list it in `collections`).
2. Id: add the section id (the `#anchor`, e.g. `talks`) to `src/sections.ts`.
3. Component: create `src/components/sections/<Name>Section.astro` (copy a similar one) and register it
   in `sectionComponents` in `src/pages/index.astro`. The build fails if an id has no component.
4. Menu: add `- id: talks` and its `label` to `src/content/site/site.yaml`, where you want it in the order.

## Styling

- Design tokens (colors, type scale, spacing, motion) live only in `src/styles/tokens.css`.
  Dark theme is the default; the light theme follows the system setting.
- Base styles are in `src/styles/global.css`; each component keeps its own scoped `<style>`.
- Fonts are set in `astro.config.mjs` (`fonts`): change the `name` to switch font, nothing else changes.

### Motion

- Reveal on enter and the hero entrance live in `src/styles/motion.css`; distance, duration and delays are
  tokens in `tokens.css` (`--reveal-distance`, `--reveal-duration`, `--reveal-stagger`, `--hero-stagger`).
- Add `class="reveal"` to an element: the first time it enters the screen it rises from below and fades in
  (a timed transition, independent of scroll speed). `style="--reveal-order: 1"` (2, 3, ...) starts it a
  little after its siblings. New content entries are animated automatically.
- A small script (`src/scripts/reveal.ts`, IntersectionObserver) marks elements as they enter; a click on a menu link replays the reveal of that section. Without
  JavaScript, and for visitors with reduced motion, nothing is hidden: everything is shown at once.
- The header background fades in with pure CSS (`animation-timeline: scroll()`, `--header-solid-after`).
- **Fire meter** (`src/components/FireMeter.astro` + `src/scripts/fire-meter.ts`): a slim bar on the right
  edge fills from the top down as you scroll, with a green flame at its leading edge that grows and glows
  brighter at each level. One level per section in the menu (reached when the section's top passes 60% of
  the window), plus a last one at the very bottom. It follows `site.yaml` automatically: add, hide or
  reorder sections and the levels follow. No marks on the bar. On a level up the flame flares and throws
  a few sparks (`src/components/Sparks.astro`), once the scroll stops.
  Where the browser supports scroll-driven animations the fill moves in pure CSS; elsewhere the script
  updates it (once per frame). Decorative (`aria-hidden`), shown only with JavaScript.
- **Finale** (`src/components/Finale.astro`): a "Level complete" card in the page, just above the footer,
  so it never covers anything. Its space is reserved from the start (invisible until reached, so nothing
  moves when it arrives). The first time most of it comes into view (once per page load, nothing is
  stored) it rises in, its top line fills, the flame pops into the round badge with sparks and the text
  follows; at the same moment the meter's flame bursts (jump, wide flare, all the sparks). It stays until
  the visitor closes it with ×. Texts in `ui.finale`. Sizes and timings are tokens in `tokens.css`
  (`--fire-*`, `--spark-*`, `--finale-*`).
- With reduced motion the meter still fills but nothing flickers, flares or throws sparks, and the card
  simply appears. Without JavaScript neither is shown (and the card takes no space).
- Animate only `opacity` and `transform`. In component styles write `animation-timeline` with longhands
  (`animation-name`, ...) or a `var()` in the `animation` shorthand: otherwise the build minifier folds the
  timeline into the shorthand and browsers ignore the whole animation.

## Maintenance

The site is static: no server, database, forms, cookies or tracking, so there is little to attack once it
is online. What needs care is the code that builds it and the GitHub account that publishes it.

- **Every 3–4 months** (about 30 minutes), on a `feature/deps` branch: `npm outdated`, then `npm update`,
  `npm audit`, `npx astro check`, `npm run build`, look at `npm run preview`, open a pull request.
  A new **major** Astro version (8.x, ...): read its upgrade guide first, do it in its own branch.
- **Once a year**: move `.nvmrc` to the current Node LTS; check the Actions tab for warnings about
  outdated actions (`actions/checkout`, `withastro/action`, ...) and bump their versions in `.github/workflows/`.
- **Security alerts**: GitHub emails you about vulnerable dependencies if Dependabot alerts are on
  (Settings → Advanced Security). Fix them with the same `feature/deps` routine.
- **Account**: keep two-factor authentication on the GitHub account; it is the only key to the site.
- **New dependencies**: each package is code that runs at build time. Add one only when really needed.
- **Never commit** personal data beyond what the site shows (phone, address, private email), CV drafts,
  files over 2 MB or video files.
