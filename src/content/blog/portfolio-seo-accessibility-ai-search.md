---
title: "Using Codex to audit SEO, accessibility and AI search"
description: "How I used Codex and free scans to audit my portfolio, ship agent discovery and test indexing, keyboard navigation and mobile performance."
date: 2026-12-28
tag: "Tooling"
cover: "/blog/portfolio-audit-cover.svg"
socialImage: "/blog/portfolio-audit-cover.png"
---

My last post was about PostgreSQL locks at a hackathon. This time I wanted to know how well the site hosting that post worked for search engines, AI agents and people navigating with a keyboard. I ran a public scan, gave the findings to Codex and used the results of each test to decide what to change next. [Hackathon write-up](/blog/mal4-hackathon-where-code-was-optional/)

I started with Is It Agent Ready. My portfolio went from **Level 1 to Level 5**, with **15 of the 23 selected checks passing** after the deployment and DNS update. On the hire page, Lighthouse gave me an accessibility score of 100 and a keyboard walkthrough revealed that reaching the content meant tabbing through the navigation first. [Live agent readiness report](https://isitagentready.com/jkartik.in) · [Hire page](/hire/)

## 1. Save a baseline for the pages people need

I started with the homepage, the hire page, a project and an article. Each answers a different question. Who am I? What can I help with? What have I built? What did I learn that someone else can use? Enter your deployed domain in Is It Agent Ready and open the failed checks to see their evidence and suggested fixes. Save the date, URL and findings. For Lighthouse, record the device profile so you can rerun the same test. [Is It Agent Ready](https://isitagentready.com/)

For the technical crawl, I fetched all 38 HTML pages in my sitemap at the time. Each returned successfully with its expected canonical URL, a unique title, a description and no `noindex` directive. That establishes what the server delivers. For an individual URL, Search Console tells me what Google actually indexed and which canonical it selected. Those are two useful checks to do in that order. [Google’s URL Inspection guide](https://support.google.com/webmasters/answer/9012289)

On another small site, I would run these checks in order.

1. **Crawl the site.** Look for broken internal links, redirect chains, unexpected `noindex` directives and canonical URLs that point to the wrong page. Check that important pages have ordinary HTML links pointing to them.
2. **Inspect a few priority URLs in Search Console.** Submit the sitemap and inspect a page from each template. If a page is indexed and getting impressions, look at the queries before rewriting the title. The searches people already make can show where the page’s promise is unclear.
3. **Make the page answer a specific question.** My Railway Concession write-up explains booking rules, PostgreSQL history and admin workflows. Naming those details in the title and opening helps readers decide whether the page answers their question. [Railway Concession write-up](/blog/when-a-form-becomes-infrastructure/)
4. **Test the structured data against the visible page.** My homepage describes a person and my posts describe articles. I check the author, dates and images against the rendered page. Google’s test checks eligibility for its supported appearances, and Schema.org’s validator checks the markup more broadly. [Rich Results Test](https://search.google.com/test/rich-results) · [Schema Markup Validator](https://validator.schema.org/)

## 2. Turn the scan into a task for your coding agent

I opened the portfolio repository in Codex and pasted the failing checks with their suggested fixes and documentation links. The scanner could tell me the homepage had no discovery headers. Codex could look inside the repository, find that Nginx served the production response and put the headers where they would actually reach the browser.

Here’s a prompt adapted from that request. Give your agent the live URLs, the scanner output and access to the site’s repository.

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

I asked Codex to split the implementation across sub-agents. One built Markdown and search from the public pages, one handled the discovery documents, and one built the MCP and A2A endpoints. The main agent wired those pieces into Nginx and Docker, added WebMCP and tested them together. Search was a shared dependency, so agreeing on its input and response format early gave each piece the same set of results to work with.

## 3. Test the changes through the production setup

The site already served static Astro HTML through Nginx. Codex kept that setup and added a small Node service for the agent requests. A build step reads the public HTML in the sitemap, produces Markdown and builds one search index. A new article joins the index on the next build. The blog editor stays outside it because its URL is outside the sitemap. [Implementation commit](https://github.com/KartikJain14/jkartik.in/commit/3103c10)

- **Discovery.** The homepage sends `Link` headers to an API catalog, an OpenAPI description and an agent catalog. I also published an Agent Skills index with a guide to researching the portfolio and a Poppy manifest for signed-out access. [API catalog](https://jkartik.in/.well-known/api-catalog) · [Agent catalog](https://jkartik.in/.well-known/ai-catalog.json)
- **Reading and search.** A request with `Accept: text/markdown` can get Markdown at the same URL. Both versions send `Vary: Accept` so caches can keep them apart. The homepage advertises the search endpoint in HTML and in Markdown front matter. Search returns links to the original pages.
- **Working tools.** MCP, A2A and WebMCP expose read-only portfolio search. They use the same index, so a query for “railway concession” can find the project and its companion article across interfaces.
- **Crawler policy.** Content Signals make the site's existing permissions for search, AI input and training explicit.

I can reproduce the production setup locally with the same Docker image the deployment uses. In this repository, the build and SEO audit run with these commands.

```bash
npm ci
npm run build
npm run check:seo
docker compose up --build
```

With the preview running, use a second terminal to test what a browser or agent receives.

```bash
site=http://localhost:8080
curl -fsSI "$site/"
curl -fsSI -H 'Accept: text/markdown' "$site/"
curl -fsS "$site/.well-known/search?q=railway+concession"
```

The first request should return HTML headers and the discovery `Link` header. The second should return `Content-Type: text/markdown; charset=utf-8`. Both should include `Accept` in `Vary`. The search request should return relevant links under a `# Search results` heading. Codex also called the MCP and A2A endpoints and exercised WebMCP in Chromium. Ask your agent to show a representative tool call and result alongside the discovery document it added.

OAuth discovery belongs with protected APIs, and payment and checkout discovery belong with services that take payments. On this portfolio, the useful agent actions were reading and search.

## 4. Deploy, finish the dashboard changes and rescan

Codex pushed the verified commit. My existing GitHub Actions workflow published the image and Watchtower picked it up on the server. I handled the DNS change directly in the Cloudflare dashboard. Under **DNS → Records**, I added an SVCB record named `_index._agents` with priority `1`, target `jkartik.in` and value `alpn=h2`. A TXT record at the same name points to the catalog filename. [Scanner’s DNS-AID guide](https://isitagentready.com/.well-known/agent-skills/dns-aid/SKILL.md)

```text
Name: _index._agents
Type: TXT
Content: "txtvers=1" "well-known=ai-catalog.json"
```

```bash
dig +short _index._agents.jkartik.in SVCB
dig +short _index._agents.jkartik.in TXT
```

Repeat the HTTP checks with `site=https://jkartik.in`, or your own domain, and rerun the original scanner with the same checks selected. In my case, the deployment took the report to 14 passes and the DNS update added the fifteenth. Test the deployed URL after changes to a reverse proxy or CDN because it is the response a crawler actually sees.

## 5. Check accessibility with a keyboard

I ran a simulated mobile Lighthouse audit on the live hire page. That run scored 100 for performance, accessibility and SEO, with a Largest Contentful Paint of 1.1 seconds. It also estimated **374 KiB of potential image savings**. Several portfolio screenshots are displayed inside small phone and browser frames, so I would start by serving smaller variants through `srcset` and `sizes`, then rerun the same test. PageSpeed Insights can also show real-user measurements when the page or origin has enough data. [PageSpeed Insights methodology](https://developers.google.com/speed/docs/insights/v5/about)

Then I tested the hire page at a narrow viewport using Tab. The first five stops were the site name, Hire, Résumé, Blog and Projects. The page has a main landmark, and I found no skip-to-content link. The follow-up I would give Codex is specific. Add a “Skip to main content” link as the first keyboard stop, reveal it on focus and verify that activating it moves focus into the main content. [W3C accessibility checks](https://www.w3.org/WAI/test-evaluate/preliminary/)

For a first pass on any site, run WAVE or Lighthouse and then try the main task yourself. [WAVE accessibility evaluator](https://wave.webaim.org/)

- Use Tab and Shift+Tab through the nav and primary actions. Check that focus stays visible, including around sticky banners.
- If a project gallery opens a dialog, open it with the keyboard, close it with Escape and check where focus returns.
- Zoom the page and try a narrow viewport. Read the body text in both themes and check whether controls remain usable.
- Listen to the headings, links and form labels with a screen reader. Give informative screenshots useful alt text, and use empty alt text on images that are purely decorative.

## 6. Track what search engines and AI answers actually surface

Answer engine optimization (AEO) and generative engine optimization (GEO) are labels for improving how your work shows up in generated answers. A discovery scan checks what you publish for agents. To measure whether anyone actually sees or cites your work, look at the search platforms’ own reports. Google Search Console has a Generative AI performance report for AI Overviews and AI Mode. Bing Webmaster Tools shows cited pages and the search queries associated with those citations across its supported experiences. [Google’s report](https://support.google.com/webmasters/answer/16984139) · [Bing’s AI Performance report](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c)

I would also save two prompts and run them periodically with web search enabled. One can check identity, like “What backend systems has Kartik Jain built?” The other can check a specific piece of work, like “What did the VARSEER benchmark find about LLM-based vulnerability triage?” Record the date, engine, actual cited URL and any wrong claims. For the second question I’d expect a citation to the write-up that contains the experiment and its limits. [VARSEER write-up](/blog/finding-a-bugs-siblings/)

If an answer consistently misses a useful detail, check where that detail lives. A result buried in a screenshot or several paragraphs down is a good candidate for a short, visible summary with a link to the underlying evidence. Google’s guidance for its generative search features starts with the same foundations as ordinary search, including crawlable pages and original content that serves a real question. [Google’s guide to AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

## The free tools I would keep

| Check | Tool | What I would look at first |
| --- | --- | --- |
| Indexing and search traffic | [Google Search Console](https://search.google.com/search-console) | Indexed URLs, selected canonicals and queries for the pages I care about |
| Technical crawl | [Screaming Frog](https://www.screamingfrog.co.uk/seo-spider/) or [Bing Site Scan](https://www.bing.com/webmasters/help/site-scan-623520c9) | Broken links, redirects and missing metadata. Screaming Frog’s free crawl covers up to 500 URLs. |
| Mobile speed | [PageSpeed Insights](https://pagespeed.web.dev/) | The largest visible element, image sizing and layout shifts |
| Accessibility | [WAVE](https://wave.webaim.org/) and a keyboard | Visible focus, names and labels, contrast, and whether I can finish the main task |
| AI citations | [Bing AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) and [Ahrefs’ free checker](https://ahrefs.com/ai-visibility-checker) | Real citations from Bing’s report and a small cross-platform snapshot from Ahrefs |
| Agent discovery | [Is It Agent Ready](https://isitagentready.com/) | Headers, Markdown and discovery documents, followed by a real call to any advertised tool |

On my portfolio, the next changes I’d test are a skip link and smaller showcase screenshots. Both are concrete enough to verify on the same page with the same test setup. Search visibility will take a longer look at which pages earn impressions and which sources generated answers cite.
