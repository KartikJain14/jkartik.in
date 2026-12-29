---
# ══════════════════════════════════════════════════════════════
#  PROJECT TEMPLATE. Copy me, then delete what you don't need.
#
#  1. Copy this file to a slug:  src/content/projects/my-project.md
#  2. It publishes at:           /projects/my-project/
#  3. Files starting with "_" are ignored, so THIS file never shows up.
#
#  The facts beside the story (role, year, status, stack) and the Live
#  and Source buttons come from the frontmatter below. You only write
#  the story. How it should sound: docs/writing.md
# ══════════════════════════════════════════════════════════════

title: "Project name"
# short: "Two words"            # OPTIONAL. Shown while the page opens. Needed when the title is longer than two words.
description: "One line, up to 155 characters. Shows on the card, in the list, under the title and in search results."
# seoDescription: "Only if search results need a different line. Up to 155 characters, different from every other page."
tag: "Backend"                       # Backend · Payments · APIs · Tooling · Realtime · Infra …
stack: ["Node.js", "PostgreSQL", "Redis"]
role: "Backend & infra"              # your part, exactly: "Solo", "Team of three, backend", "Took over, maintain solo"
year: 2026
status: "In production"              # e.g. In production · Shipped · Prototype
# live: "https://example.com"        # OPTIONAL → renders a "Demo ↗" button
# source: "https://github.com/you/repo"  # OPTIONAL → renders a "Source ↗" button
# cover: "/projects/my-cover.jpg"    # OPTIONAL. A screenshot in public/projects/, or a dotted object, "/art/name.png". Omit → the title is the picture.
featured: false
order: 10                            # sort order across projects (lower = earlier)
---

Start with the situation: who had the problem, and what it looked like on the
day. Two or three sentences. Not a definition, and not a list of features.

## A heading that says what the section says

"Two rounds of bidding, one purse" is better than "How it works". Pick the one
or two decisions that were actually difficult and explain those. Let the shape
follow the story: two project pages with the same headings means one is wrong.

```js title="server.js"
app.get("/health", (_, res) => res.json({ ok: true }));
```

Everything in the blog template works here too: tables, pictures
(`![what it shows](/projects/shot.jpg)`, files in `public/projects/`) and callouts.

## What it doesn't do

Say what is missing, or what you would change. If other people built it with
you, say who did which part. Then stop. No closing moral needed.
