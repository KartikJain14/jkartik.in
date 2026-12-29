# jkartik.in

The source of [jkartik.in](https://jkartik.in/). Astro static site, no client framework, no CMS.

How it is written: `docs/writing.md`. What to do each month: `docs/maintenance.md`. What is counted: `docs/analytics.md`.

## Run it

```sh
npm install
npm run dev       # work on it
npm run build     # production build in dist/
npm run preview   # serve dist/
npm run check     # types and content schema
npm run check:seo # titles, descriptions, dates, structured data, alt text, links and anchors in dist/
npm run preview:drafts   # build and serve with the unapproved client reviews showing
npm run resume    # rebuild the résumé PDFs from resume/
node art/render.mjs <name>     # draw the dotted object of a project or article from art/scenes/
node art/diagrams.mjs <name>   # print a diagram from art/diagrams/, wide and for phones
node art/cards.mjs <name>      # draw the picture a shared project or article shows
npm run pictures  # redraw the dot prints and smaller copies (dev and build do this by themselves)
npm run indexnow -- --submit   # after publishing: tell Bing and others which pages changed
npm run paid -- <amount> <currency> <source>   # note a payment in Umami, see docs/analytics.md
```

## Add, edit or remove content

| To… | Do this |
|---|---|
| Add a post | Copy `src/content/blog/_template.md` to `src/content/blog/<slug>.md`. Images go in `public/blog/`. Add its line to `public/llms-full.txt`; the check says which. Then `node art/cards.mjs <slug>`. |
| Add a project | Copy `src/content/projects/_template.md` to `src/content/projects/<slug>.md`. Images go in `public/projects/`. Then `node art/cards.mjs <slug>`. |
| Give one a picture | See “Pictures” below |
| Remove one | Delete its file and its images, also in `public/art/`, `art/scenes/` and `public/og/`. |
| Reorder or feature a project | Change `order` (lower is earlier) or `featured`. The homepage shows the first six. |
| Add a client site | Add an entry to `src/data/showcase.ts` and `<slug>-desktop.webp` and `<slug>-mobile.webp` to `public/hire/shots/`. Counts, filters and the gallery follow. |
| Change hire copy, FAQ, quotes | `src/data/hire.ts` |
| Change or add a page under `/hire/` | `src/content/services/<slug>.md`, from `_template.md` there. The menu, search, sitemap, structured data and the list at the end of the other pages follow. Its card on `/hire/` is in `services` in `src/data/hire.ts`. Then draw its share image with `scripts/og.mjs`, and add its line to `public/llms.txt` and `public/llms-full.txt`. |
| Publish a client review | Set `approved` in `src/data/quote-drafts.ts`, once the client has agreed to the exact text. The four on `/hire/` are named in `hireQuotes` in `src/data/hire.ts`; the pages under it show the reviews of the work they show |
| Count a new press | `data-track` on the link or button. Names and rules: `docs/analytics.md` |
| Show typed text again somewhere | Give that element `class="rr-block"`, so that it is left out of recordings |
| Change the email address or the link to the previous version | `src/data/site.ts` (`OLD_SITE`), then `public/llms.txt`, `public/humans.txt` and `resume/` |
| Change a résumé | `resume/CAREER.md` and `resume/facts.tex`, then `npm run resume`. Sizes, dates and first-page pictures follow. Guide: `resume/README.md` |
| Add a résumé | A `.tex` file in `resume/roles/`, `npm run resume`, and an entry in `src/data/resumes.ts` |
| Add a research case | `src/data/disclosures.ts`. Pick its `group`; add `year` only if you know it |
| Write a post and see it as you type | `/blog/preview/`. It stays in your browser |
| Put a file name on a code block | ```` ```ts title="server.ts" ```` |
| Give a picture a caption | `![what it shows](/blog/picture.png "The caption")` |
| Change homepage copy and roles | `src/data/home.ts` |
| Add a photo to the collage | Put it in `public/me/`, add a line to `collage` in `src/data/home.ts` |
| Change a hero portrait | Replace the photo in `photos/`, set its crop in `PORTRAITS` in `scripts/dither.mjs` |
| Speed of the line round the search box | `--search-line` in `src/styles/design.css` |
| What the footer face says when poked | `STEPS` in `src/scripts/buddy.ts` |
| Finer or bolder dots, larger or smaller opening | `--dot` and `--brush` in `src/styles/design.css` |
| Change ink, paper, typeface, sizes, dots, corners, speed | `src/styles/design.css` |

Every list, related posts, search, RSS, the sitemap, and the Markdown pages come from these files. A post or project without a cover gets its title as the picture. `../checks/content.sh` adds and removes a sample of each to prove it.

## Analytics

My own Umami, at `stats.jkartik.in`: page views, events, speed, errors, and, when they are switched on there, replays and heatmaps. Only the build in `.github/workflows/publish.yml` counts, and only on jkartik.in. What is sent, and how to set up each page of Umami: `docs/analytics.md`.

## Where things are

- `src/styles/design.css`: every setting that is a matter of taste. Start here to change the look.
- `src/styles/global.css`: type, buttons, dock, search, motion, all built from those settings.
- `src/components/`: shared parts, with `hire/` for that page.
- `scripts/dither.mjs`: before every dev and build, prints images as one-ink dot plates and makes smaller copies of every screenshot and photo in `public/_d/`. `srcsetFor()` in `src/lib/pictures.ts` lists them for an `<img>`. Always give `sizes={sizesFor('…')}` with it, as wide as the picture is really shown, or the browser takes a larger one than it needs. Pictures in Markdown get both by themselves.
- `scripts/preload-modules.mjs`: after the build, names every script a page needs in its head, so they load together.
- `src/lib/prose.mjs`: turns Markdown's HTML into the site's code blocks, figures and tables. The draft page uses the same code.
- `resume/`: the résumés and the master profile. Start with `resume/README.md`.
- `scripts/build-resume.mjs`: builds and checks the résumé PDFs. `scripts/ats-check.mjs` gives a rough score.
- `scripts/resume-previews.mjs`: first page, size and date of every PDF.
- `src/scripts/recorder.ts`: starts Umami's replays and heatmaps, and says who is never recorded. `scripts/paid.mjs`: notes a payment.
- `scripts/build-agent-content.mjs`: Markdown and search text of every page, at the end of each build.
- `docker/`, `Dockerfile`, `compose.prod.yml`: the server. Every redirect and security header is in `docker/nginx.conf`, except the security policy (CSP): `scripts/csp.mjs` writes that in every build, from the pages themselves. Browsers block scripts, pictures and videos from any address it doesn't name (YouTube is named), and the build stops if a page uses one.
- `scripts/og.mjs`: redraws the link-preview images from the real pages: the homepage, `/hire/` and each page under it. Run by hand after a design change or a new service page.
- `scripts/skeleton.mjs`: draws the skeleton on `/hire/` (poses and frames at the top of the file) into `src/styles/skeleton.png`. Run by hand after changing it.
- `scripts/favicon.mjs`: draws the tab icon, a pixel face. Run by hand after changing the drawing or the ink.
- `docs/`: writing, analytics, maintenance.
- `.github/`: `quality.yml` checks every pull request, `publish.yml` publishes, Dependabot updates once a month.

## Keeping it light

- An animation that never ends gets `data-loop` on its element. It then stands still while it is off screen (`ui.ts`, `global.css`). Move it in steps, not smoothly: ten to fifteen a second look the same here and cost far less.
- Styles travel inside each page (`inlineStylesheets` in `astro.config.mjs`), so the first visit paints one round trip earlier.
- The stand-in fonts at the top of `global.css` have the width and height of the real ones. A new typeface needs its own numbers there, or the text jumps when it arrives.

## Without scripts, and on paper

Every page must also work without its scripts and on paper. A button that only a script can answer is hidden by `html:not(.js)` (the end of `global.css`, or the component itself). `@media print` there turns every page dark on white, opens the folds and leaves out what only works on a screen; give a new section that isn't meant for paper a line in it. Start a view transition with `viewChange()` from `src/scripts/ui.ts`: a second press cuts the first one short, and that would otherwise be counted as an error.

## Pictures

A project or article shows, in this order: its real screenshot or photo (`photo:` in the file, or `projectPhotos` and `projectPhones` in `src/data/home.ts`), its `cover:`, or else its title.

- **Dotted objects**: `cover: "/art/<name>.png"`. For anything without a screenshot. `art/scenes/<name>.mjs` describes a small 3D object, `node art/render.mjs <name>` lights it and prints it as dots; the file is a mask, so it takes the colours of the theme. `art/kit.mjs` has the parts and explains itself; `art/scenes/bad-db.mjs` is a short example.
- **Diagrams**: `art/diagrams/<name>.html`, look in `art/diagrams.css`, printed with `node art/diagrams.mjs <name>` to `public/blog/`. One ink on the paper colour `#e4e1d8`, no greys: that is how the site knows a diagram, and in the dark theme it swaps light and dark. If the paper colour in `design.css` changes, change it there and in `src/lib/pictures.ts` too, and print them again.
- **Share cards** (LinkedIn, WhatsApp): `node art/cards.mjs` draws all of them from the titles and the pictures above. `scripts/og.mjs` does the homepage, `/hire/` and its pages.

The three `art/` commands are run by hand; their results are kept in the project, so building the site needs none of it. Diagrams and cards use the browser that `npx playwright install chromium-headless-shell` installs.

Screenshots rest as a grey newsprint print and turn to colour under the pointer, or in the middle of the screen on touch. Mark a picture with `data-lit` to give it this; set `--print-l` and `--print-d` to `none` in `design.css` to keep everything in colour. Wide tiles are 16:10, so 1200 × 750 pictures fit without cropping.

MPSTME ACM is the live site, mpstmeacm.com. GhostShare, Railway Concession and Delego are the real apps run locally with made-up sample data ("Student 01", SAP ID 70000000000), so no real student or user appears. Keep it that way when you retake them.

Fonts are self-hosted (Redaction, Newsreader, Departure Mono, all OFL). Icons are Pixelarticons (MIT).
