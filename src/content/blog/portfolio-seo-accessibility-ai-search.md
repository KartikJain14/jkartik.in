---
title: "Using Codex to audit SEO, accessibility and AI search"
short: "Site audit"
description: "I scanned my own site, handed the failures to a coding agent and checked its work. What improved, what it couldn't tell me, and the prompt I used."
date: 2026-12-28
updated: 2026-12-29
tag: "Tooling"
cover: "/art/portfolio-audit-cover.png"
---

My last post was about [PostgreSQL locks at a hackathon](/blog/mal4-hackathon-where-code-was-optional/). This time I wanted to know how well the site hosting that post worked for search engines, for AI agents, and for someone getting around with a keyboard.

I ran a public scan, gave the failures to Codex, and let the result of each test decide what to change next. On [Is It Agent Ready](https://isitagentready.com/), the site went from **Level 1 to Level 5**, with **15 of the 23 selected checks passing**. On the [hire page](/hire/), Lighthouse gave me 100 for accessibility. Then I put the mouse away and pressed Tab, and had to go through the whole navigation before reaching anything useful. The perfect score hadn't mentioned that.

<div class="admonition info">

**Since this was written, the site has been rebuilt.** The numbers below describe the version I tested in December 2026. The new one has the skip link I was missing.

</div>

## 1. Write down where you started

Pick a few pages that do different jobs. I used the homepage, the hire page, a project and an article. Run the scan, then save the date, the URLs and the findings, and for Lighthouse the device profile too. Without that you can't tell an improvement from a different test.

I also fetched all 38 pages in my sitemap. Each loaded, named the right canonical URL, had its own title and a description, and wasn't blocked with `noindex`. That tells you what your server sends. It doesn't tell you what Google did with it, and only [URL Inspection in Search Console](https://support.google.com/webmasters/answer/9012289) can.

For another small site I'd go in this order:

1. **Crawl it.** Look for broken links, chains of redirects, stray `noindex` tags and canonicals pointing at the wrong page. Make sure every important page has an ordinary link to it.
2. **Inspect a few URLs in Search Console**, one for each kind of page. If a page already gets impressions, read the queries before you touch its title.
3. **Make each page answer something specific.** A reader should be able to tell from the title and the first lines whether it's for them.
4. **Compare the structured data with the page.** Mine says the homepage is about a person and the posts are articles. The author, dates and images should match what's visible. Google's [Rich Results Test](https://search.google.com/test/rich-results) checks what Google can use, and the [Schema Markup Validator](https://validator.schema.org/) checks everything else.

## 2. Turn the scan into a task

I opened the repository in Codex and pasted in the failing checks with their suggested fixes. The scanner could tell me the homepage sent no discovery headers. Codex could look inside the repository, find that Nginx serves the production response, and put the headers where they'd actually be sent.

This is the prompt, adapted so you can reuse it:

```text
Audit this website using the scan results below. Start by inspecting
the repository, build commands and production serving configuration.

Live URLs: [homepage, key landing page, one article or project]
Scan results: [check name, URL, evidence, and relevant docs]

For each finding, explain what applies and point to the relevant
template, asset or server config. Implement the fixes that belong
in this repository. Preserve the site design, existing URLs,
crawler policy and deployment workflow.

If you add an agent capability, make a real request to it and
check that its response matches what the site advertises.
Run the existing build and SEO checks and test the affected
pages through the production preview.

Keep the changes local for review. Report what changed, the
before-and-after evidence, and any dashboard or DNS steps I need
to perform. Treat live deployment as a separate step.
```

I asked it to split the work across sub-agents. One produced Markdown and search from the public pages, one wrote the discovery documents, and one built the MCP and A2A endpoints. All three needed search, so the format of its results was agreed first.

## 3. Test it the way it will really run

The site is static HTML from Astro behind Nginx. Codex kept that and added a small Node service for agent requests. During the build, a script reads the public pages in the sitemap, turns them into Markdown and makes one search index, so a new article joins by itself. The [implementation commit](https://github.com/KartikJain14/jkartik.in/commit/3103c10) is public.

- **Finding things.** The homepage sends `Link` headers to an [API catalog](https://jkartik.in/.well-known/api-catalog), an OpenAPI description and an [agent catalog](https://jkartik.in/.well-known/ai-catalog.json).
- **Reading.** A request with `Accept: text/markdown` gets Markdown from the same URL. Both versions send `Vary: Accept`, so that a cache doesn't mix them up.
- **Searching.** MCP, A2A and WebMCP all offer the same read-only search over the same index.
- **Permissions.** Content Signals in `robots.txt` state what crawlers may use the site for.

The production setup runs locally with the same Docker image:

```bash
npm ci
npm run build
npm run check:seo
docker compose up --build
```

In a second terminal, ask for what a browser or an agent would ask for:

```bash
site=http://localhost:8080
curl -fsSI "$site/"
curl -fsSI -H 'Accept: text/markdown' "$site/"
curl -fsS "$site/.well-known/search?q=railway+concession"
```

The first should return HTML and the discovery `Link` header. The second should say `Content-Type: text/markdown; charset=utf-8`. Both should include `Accept` in `Vary`. The search should list relevant pages under `# Search results`. If your agent adds a tool, ask it to show you a real call and a real answer, because a document describing a tool passes most scans whether or not the tool works.

Some checks I left failing. Sign-in discovery is for APIs with accounts, and payment discovery is for sites that sell things. This site does neither, and 23 out of 23 would have meant advertising something that doesn't exist.

## 4. Deploy, then scan again

Codex pushed the commit, GitHub Actions built the image, and the server picked it up. That took the report to 14. The fifteenth was a DNS change I made by hand in Cloudflare: an SVCB record named `_index._agents` with priority `1`, target `jkartik.in` and value `alpn=h2`, and a TXT record with the same name. The scanner has [a guide to these](https://isitagentready.com/.well-known/agent-skills/dns-aid/SKILL.md).

```text
Name: _index._agents
Type: TXT
Content: "txtvers=1" "well-known=ai-catalog.json"
```

```bash
dig +short _index._agents.jkartik.in SVCB
dig +short _index._agents.jkartik.in TXT
```

Then run the HTTP checks again on the live address. A proxy or a CDN can change a response, and the live one is what a crawler sees.

## 5. Put the mouse away

A simulated mobile Lighthouse run on the live hire page gave 100 for performance, accessibility and SEO, with the largest element painted in 1.1 seconds. It also estimated **374 KiB** I could save on images, because full screenshots were being squeezed into small frames. [PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about) adds measurements from real visitors when a page has enough of them.

Then I opened the page in a narrow window and used only Tab. The first five stops were the site name, Hire, Résumé, Blog and Projects. There was no link to skip to the content. An automated check can tell that a landmark exists. It can't tell you that reaching it is tedious.

A first pass for any site, after [WAVE](https://wave.webaim.org/) or Lighthouse and with the [W3C's easy checks](https://www.w3.org/WAI/test-evaluate/preliminary/) beside you:

- Go through the navigation and the main actions with Tab and Shift+Tab. Can you always see where you are?
- Open a dialog from the keyboard and close it with Escape. Where does the focus go?
- Zoom in, narrow the window, and read the text in both themes.
- Listen to the headings, links and form labels in a screen reader. Describe the pictures that carry information, and leave decorative ones with empty alt text.

## 6. Being readable isn't being cited

A discovery scan checks what you publish. Whether an AI answer ever mentions you is a separate question, and it has separate sources. Search Console [reports on AI Overviews and AI Mode](https://support.google.com/webmasters/answer/16984139). Bing Webmaster Tools [shows which pages were cited](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) and for which queries.

I'd also keep two questions and ask them now and then with web search switched on. One about identity: "What backend systems has Kartik Jain built?" One about a specific piece of work: "What did the VARSEER benchmark find about LLM-based vulnerability triage?" Write down the date, the engine, the page it cited and anything it got wrong. For the second, a good answer should lead to [the write-up](/blog/finding-a-bugs-siblings/).

If answers keep missing something useful, look at where it lives. A result inside a screenshot, or nine paragraphs down, is easy to miss for people as well. [Google's guidance for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) starts where ordinary search does, with pages that can be crawled and content worth reading.

## The free tools I'd keep

| Check | Tool | What I'd look at first |
| --- | --- | --- |
| Indexing and traffic | [Google Search Console](https://search.google.com/search-console) | Indexed URLs, chosen canonicals, queries for the pages I care about |
| Crawl | [Screaming Frog](https://www.screamingfrog.co.uk/seo-spider/) (free up to 500 URLs) or [Bing Site Scan](https://www.bing.com/webmasters/help/site-scan-623520c9) | Broken links, redirects, missing metadata |
| Mobile speed | [PageSpeed Insights](https://pagespeed.web.dev/) | The largest element, image sizes, layout shifts |
| Accessibility | [WAVE](https://wave.webaim.org/) and a keyboard | Visible focus, labels, contrast, and whether I can finish the main task |
| AI citations | [Bing AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) and [Ahrefs' free checker](https://ahrefs.com/ai-visibility-checker) | Real citations from Bing, and a small sample across other engines |
| Agent discovery | [Is It Agent Ready](https://isitagentready.com/) | Headers, Markdown and discovery documents, then a real call to any tool you advertise |

If you only do one of these today, do the keyboard. It needs no tool at all, and on my site it found what the scores had missed.
