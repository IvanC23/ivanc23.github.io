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

## Editing content

All text on the site lives in `src/content/`. Code never needs to change to add or edit an entry.
The fields of every collection are defined (with comments) in `src/content.config.ts`.
If a required field is missing or wrong, `npx astro check` and `npm run build` fail with a message that
names the file and the field.

| Folder                 | What it is                    | One entry =                        |
| :--------------------- | :---------------------------- | :--------------------------------- |
| `profile/profile.yaml` | Name, title, contacts (Hero)  | single file, edit in place         |
| `work/`                | Jobs, newest first            | one `.md` file                     |
| `projects/`            | Projects (featured + others)  | one `.md` file + its cover image   |
| `education/`           | Degrees, thesis, awards       | one `.md` file                     |
| `side/`                | Blender / Unreal / course work | one `.md` file + its image        |
| `about/about.md`       | Bio (body) + skill groups     | single file, edit in place         |

### Add an entry in three steps

1. Copy an existing file in the same folder and rename it (the file name becomes the entry id,
   use lowercase-with-dashes, e.g. `paradox.md`).
2. Put its image, if any, **next to the `.md` file** and point to it with a relative path,
   e.g. `cover: ./paradox.jpg`. Keep images under 2 MB. Always fill the matching `...Alt` text.
3. Edit the fields between the `---` lines and the text below them. Run `npx astro check`.

Conventions:

- Work dates are `YYYY-MM` (e.g. `2024-09`). Leave `end` out of a work entry while the role is current.
  Education dates may also be just the year, in quotes (e.g. `"2021"`).
- Projects: `featured: true` puts it among the large cards; `order` sorts them (lower first).
- `summary` is at most 160 characters.
- Videos are links (YouTube/Vimeo), never committed files.
- Markdown stays plain: no MDX, no components inside content files.

### Add a new kind of content (a new section)

1. Create the folder in `src/content/<name>/` with one sample file.
2. Add a collection for it in `src/content.config.ts` (copy a similar one) and list it in `collections`.
3. Render it in a page or section component with `getCollection('<name>')`.
