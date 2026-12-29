# Résumés

One-page résumés built from one shared list of facts, plus a long portfolio.

| Source | PDF | Use it for |
|---|---|---|
| `Kartik_Resume.tex` | `public/Kartik_Resume.pdf` | General: full-stack, backend, mobile |
| `roles/Kartik_Jain_AppSec_Engineer.tex` | `public/resume/` | Cybersecurity: application security, penetration testing |
| `roles/Kartik_Jain_AI_Engineer.tex` | `public/resume/` | AI: LLM applications, agents, AI tooling |
| `portfolio/Kartik_Jain_Portfolio.tex` | `public/resume/` | The long version, for anyone who wants detail |

These three and the portfolio are the whole set. Don't add another. For one job, tailor a private copy (below).

- `CAREER.md` is the master profile. Every fact comes from it.
- `facts.tex` holds every résumé line once, each with a short name.
- Each résumé picks lines by name and sets its own headline, summary, coursework and skills.
- `layout.tex` holds the design of the résumés. It is plain on purpose, so that parsers read it.
- `portfolio/` has the website's design: its paper, ink, fonts and menu bar. `portfolio/fonts/` holds the website's fonts converted for TeX (their license is beside them). If the colours in `src/styles/design.css` change, change them in `Kartik_Jain_Portfolio.tex` too. `node scripts/portfolio-portrait.mjs` redraws the cover portrait from the homepage photo.
- `text/` shows what a parser reads from each résumé.

## Build

```sh
npm run resume              # all of them, and the pictures on /resume/
npm run resume -- AI        # only names containing "AI"
```

It needs `tectonic` and `poppler`. A résumé that fails is reported and its old PDF stays. The build fails one that doesn't compile, runs past one page or past the margin, has a font that can't be copied as text, drops a character the font lacks, loses a heading or the email address, or contains a phone number.

For a rough score and a link check: `node scripts/ats-check.mjs public/Kartik_Resume.pdf --role general --links`. It is this project's own guide. It doesn't predict what an employer's system will do.

## Add something new

1. Add the fact to `CAREER.md`, following its section 0.3.
2. Add a line to `facts.tex`: `\fact{name}{Text.}`. A new job also needs `\defrole`, and a new project `\defproject`, whose last value is the date.
3. Put its name in the résumés that need it, for example `\project{gs}{gs-both}`.
4. Build. If a page overflows, remove the weakest line. Keep the text at 10 pt and the margins as they are.
5. Check that the three points for that résumé in `src/data/resumes.ts` still match it.
6. The portfolio, `public/llms.txt`, `public/llms-full.txt`, `src/data/home.ts` and `src/lib/seo.ts` repeat titles and dates. Change them too.

A misspelled name stops the build, so a line can't go missing unnoticed.

## Remove a résumé

Delete its `.tex`, PDF, text and picture, and its entry in `src/data/resumes.ts`. Its address may be linked elsewhere, so add a redirect in `docker/nginx.conf`, as was done for the earlier ones.

## Tailor to one job

1. Copy the closest version to `variants/`, for example `variants/2027-01-acme-backend.tex`. That folder is ignored by git.
2. In a copy of the general résumé, change the first two inputs to `../layout` and `../facts`. The others already have them.
3. List the posting's requirements and mark the ones you have real evidence for.
4. Swap lines so the evidence for the top three requirements is in the upper half of the page.
5. Use the posting's own term when it names something you did, such as "SAST" or "static analysis". Leave out what you haven't done.
6. Reorder the skills to match, and rewrite the summary if the role is different.
7. `npm run resume -- acme`, then read the PDF from top to bottom.

## Phone number

The public PDFs have none. For a direct application, make this the first line of the copy in `variants/`:

```tex
\newcommand{\phone}{+91 ...}
```

The contact details then take two lines, and the gaps tighten slightly to keep one page.

## Choosing projects

At most four on a page, and two is fine. Each one needs hard engineering that fits the role; many users alone are not enough. If two projects tell the same story, keep the harder one. Call client work by its name, without a "client project" label. The current choice for each résumé is in `CAREER.md`, section 2.

## Wording rules

- Every line must be something you can explain in an interview without notes.
- Start with what you did, then how, then the result. Add a number only if it's in `CAREER.md`.
- One or two lines per bullet.
- A link beside a heading, `\heading[jkartik.in/research]{Security Research}`, is fine on Security Research. Leave Education, Experience, Projects and Skills without one: a parser can miss a heading that shares its line.
- Inside a sentence, use `\boldrun{...}` for bold and `\together{200 MiB}` to keep a number with its unit. Plain `\textbf` makes some parsers join the next word.
