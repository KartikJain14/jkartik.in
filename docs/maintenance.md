# Looking after the site

## Before publishing anything

```sh
npm run check && npm run build && npm run check:seo
```

`check:seo` stops on: a missing or repeated title or description, a description that would be cut off, a wrong canonical address, a page missing from the sitemap, wrong or invisible dates, broken structured data, a picture without alt text, a dead link inside the site or in the files for assistants, and an article missing from `llms-full.txt`.

On GitHub, `quality.yml` runs the same on every pull request, plus Lighthouse on five pages. The limits are in `lighthouserc.json`: performance 95, the other three 100, main picture within 2.5 s, 40 kB of script, 900 kB in all. If a limit fails, find out what grew before you raise it.

The bigger browser checks (every size, every state, both themes) are in `../checks/`, outside this project. Run them after a change to the design or a component.

## Every month

- Merge Dependabot's pull request if *Quality* is green. **Merging publishes the site** once `PUBLISH` is on, so for anything bigger than a patch, run it on your computer first.
- The link check runs on the 1st. A dead client site: set `status: 'offline'` in `src/data/showcase.ts`. **An expired domain can be bought by anyone**, so don't leave a link to one.
- Read the queries in Search Console before you change any title.
- Count the enquiries that really arrived, and compare them with `contact` in Umami. `npm run paid` for what was paid.
- Umami: anything new under Errors? Watch a few replays of `/hire/`. Install its update, and look at the size of its database: replays are never deleted by themselves.

## Every six months

- Is everything on the homepage and in `src/data/hire.ts` still true? Roles, "available for", the reply time.
- The links to other companies' price lists in `src/content/services/`. The pages name no amounts, and none go in.
- The résumés: CGPA, roles and dates in `resume/CAREER.md` and `resume/facts.tex`, then `npm run resume`.
- `public/llms.txt` and `public/llms-full.txt`: the facts and the "as of" date.
- What `/publishing/` says about visitors: does it still match `docs/analytics.md`?
- `security.txt` expires a year after the last build, so publish at least once a year.
- Open the site on a real iPhone and a real Android phone.
- Do the crawler names in `robots.txt` still exist? OpenAI, Anthropic, Perplexity and Google publish theirs.

## Search Console and Bing, once

1. [Search Console](https://search.google.com/search-console): add `jkartik.in` as a *domain* property and confirm it with the TXT record it gives you.
2. Sitemaps: submit `https://jkartik.in/sitemap.xml`.
3. URL inspection: ask for indexing of `/`, `/hire/`, the six pages under it and the article you care about most. Nobody can promise when, or whether, a page is indexed.
4. [Bing Webmaster Tools](https://www.bing.com/webmasters): import from Search Console. It also reports which pages Copilot cites.
5. After publishing: `npm run indexnow -- --submit` tells Bing and others at once.
