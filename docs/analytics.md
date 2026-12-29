# What is counted, and what isn't

Umami, without cookies, on my own server at `stats.jkartik.in`. Its address and the website's ID are in `.github/workflows/publish.yml`, so only the published build counts, and only on `jkartik.in`: local copies, previews and checks never do.

To leave out your own visits, open the site, open the console and run `localStorage.setItem('umami.disabled', 1)`, once in each browser.

## Every page in Umami, and what feeds it

| In Umami | Works from | To do in Umami |
|---|---|---|
| Overview, Events, Sessions, Realtime, Compare, Breakdown, Journeys, Retention | page views and the events below | nothing |
| Performance | `data-performance` on the tracker: LCP, INP, CLS, FCP, TTFB | nothing |
| Errors | `data-errors`, with the commit as the version | nothing |
| UTM, Attribution | links with a `utm_source` (below). For Attribution pick the event `contact` | use the links |
| AI traffic | the referrer and `utm_source` of a visit that came from ChatGPT, Claude, Perplexity and others, which the site already sends | update Umami: its documentation says this page needs v3.6.0 |
| Goals, Funnels, Segments, Cohorts | the events below | create them once (below) |
| Replays, Heatmaps | `src/scripts/recorder.ts` | switch them on (below) |
| Revenue | `npm run paid` | run it when someone has paid |

AI crawlers such as GPTBot don't run scripts, so no page of Umami shows them. The server's own log does.

## Events

| Event | `what` | Means |
|---|---|---|
| `contact` | `form`, `postcard`, `email-link`, `email-copy` | **wrote, or took the address to write.** Every way in one name, for goals and funnels. Each way counts once per page |
| `hire-cta-start`, `hire-cta-mid` | the service, on its page | went to the project form |
| `hire-cta-work` | the service, on its page | went to the work |
| `hire-form-start` | | changed the first thing in the project form |
| `hire-brief-submit` | | filled in the form and it became an email. Whether they pressed send in their mail app can't be known |
| `hire-brief-copy` | | copied the brief instead |
| `hire-mailto-plain`, `hire-copy-email` | | chose plain email |
| `home-mailto`, `home-copy-email`, `home-postcard` | | wrote from the homepage |
| `resume-view`, `resume-download` | which PDF | which résumé |
| `project-live`, `project-source` | the project | left for the running thing or its code |
| `outbound` | the site, like `github.com` | any other link that leaves |
| `article-read` | the article | the end of the text was on the screen, half a minute or more after opening it |
| `cta-hire` | `article …` or `project …` | which page sent someone to `/hire/` |
| `project-paid` | | from `npm run paid`, not from the site |

Nothing anyone types is ever sent. Keep it that way: `what` is only for names from this site.

## Create once in Umami

**Goals,** "Add goal", one for each line:

| Name | Action | Value |
|---|---|---|
| Contact | Triggered event | `contact` |
| Project form sent | Triggered event | `hire-brief-submit` |
| Résumé downloaded | Triggered event | `resume-download` |
| Article read | Triggered event | `article-read` |
| Saw the hire page | Viewed page | `/hire/` |

**Funnels,** "Add funnel", window 60 (minutes from one step to the next), "Strict order" off:

| Name | Step 1 | Step 2 | Step 3 |
|---|---|---|---|
| Project | Viewed page `/hire/*` | Triggered event `hire-form-start` | Triggered event `hire-brief-submit` |
| Internship | Viewed page `/resume/` | Triggered event `resume-download` | Triggered event `contact` |
| Writing | Viewed page `/blog/*` | Viewed page `/hire/*` | Triggered event `contact` |

**Segments,** "Add segment": UTM source is `cold-email`; device is mobile; country is India. **Cohorts,** "Add cohort": triggered `contact`; viewed `/hire/`. Easier once there are visits to choose from.

## Replays and heatmaps

In Umami: Websites, Edit, "Replays & Heatmaps". Switch on both. The code shown there doesn't have to be pasted anywhere, the site loads it by itself.

| Setting | Value | Why |
|---|---|---|
| Sample rate, both | `1` | The usual 0.15 is thrown again on every page, so most visits would be recorded with pages missing |
| Mask level | Moderate | Hides everything typed. "Strict" hides all words on the page too |
| Max duration | 5 minutes (`300000`) | It starts again on every page |
| Block selector | empty | The site marks its private parts itself |

- The recorder is 62 KB. It is fetched after a page has loaded, and only while one of the two is on.
- Typed text arrives as stars, and an element with `class="rr-block"` isn't recorded at all. **Put that class on anything that shows typed text again,** like the finished brief on `/hire/`.
- A browser that asks not to be tracked (Do Not Track or Global Privacy Control), or one that saves data, is never recorded. `/publishing/` tells visitors about recording; change the two together.
- A page is 90 to 270 KB. Umami doesn't delete old replays by itself, so look at the size of its database now and then.
- The dotted portraits are drawn on a canvas, which isn't recorded, so they are missing in a replay.
- Heatmaps are drawn on top of the real page. `docker/nginx.conf` lets `stats.jkartik.in`, and no other site, show it in a frame.

## Links to use

Lowercase, hyphens, never a person's name or address.

| Where | Link |
|---|---|
| Cold email | `https://jkartik.in/hire/?utm_source=cold-email&utm_medium=email&utm_campaign=2027-01` (the month) |
| LinkedIn profile | `https://jkartik.in/?utm_source=linkedin&utm_medium=profile` |
| A LinkedIn post | `https://jkartik.in/blog/…/?utm_source=linkedin&utm_medium=post` |
| GitHub profile | `https://jkartik.in/?utm_source=github&utm_medium=profile` |

## Revenue

`npm run paid -- <amount> <currency> <source>`, for example `npm run paid -- 100 INR cold-email --dry`. The source is a `utm_source` from the table and can be left out. It goes only to Umami; nothing about it is kept here. With `--dry` it only shows what it would send; leave that out to save it. It also shows up as one visit, from the computer it was run on.

## What to look at

- **Freelance:** the Project funnel, then `contact`. The real number is how many emails arrive, so count those by hand, once a month.
- **Internships:** visits to `/resume/`, `resume-download` by `what`, and which page they came from.
- **Writing:** referrers and `article-read`. `cta-hire` shows which ones lead somewhere.

With few visitors, a percentage says very little. Look at counts over months.

## Adding an event

Put `data-track="name"` on the link or button, and `data-track-what="which"` if it helps. Don't use Umami's own `data-umami-event` on links: it cancels the click and opens the address again itself, so a download opens instead of being saved.

## Outside this project

Search Console and Bing Webmaster Tools show what people searched for, which no script on the page can. Setting them up: `docs/maintenance.md`.
