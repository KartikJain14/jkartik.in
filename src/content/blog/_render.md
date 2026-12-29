---
# ══════════════════════════════════════════════════════════════
#  BLOG POST TEMPLATE. Copy me, then delete what you don't need.
#  How it should sound: docs/writing.md
#
#  1. Copy this file to a slug:  src/content/blog/my-post.md
#  2. It publishes at:           /blog/my-post/
#  3. Files starting with "_" are ignored, so THIS file never shows up.
#
#  Everything below the second "---" is the post body (Markdown).
#  Every element the theme styles is shown once. Keep what you use,
#  delete the rest.
# ══════════════════════════════════════════════════════════════

title: "Your headline goes here"
short: "Two words"              # one or two words, shown while the page opens
description: "Up to 155 characters. Used on the card, in the list, in search results and when the link is shared."
# seoDescription: "Only if search results need a different line. Up to 155 characters."
date: 2026-08-01                # YYYY-MM-DD. Controls ordering and the displayed date.
tag: "Backend"                  # Backend · Security · Research · Red team · Infra · Auth · Tooling · Notes …
# cover: "/blog/my-cover.jpg"   # OPTIONAL. A photo or screenshot in public/blog/, or a dotted object, "/art/name.png". Omit → the title is the picture.
# updated: 2026-09-01           # OPTIONAL. Only when the substance changed, not for a typo.
# draft: true                   # OPTIONAL. true = hidden everywhere (site + sitemap) and not built. Delete to publish.
---

The first letter becomes a drop cap, so begin with a word, not a quote or a
link. Start with what happened. Reading time is worked out for you.

## A section heading

Headings use `##`, and three or more make a contents list. Text supports **bold**, *italics*,
~~strikethrough~~, and `inline code`. Link to
[another post](/blog/btree-storage-engine/), a
[project](/projects/mpstme-pics/), the [research page](/research/), or an
[external site](https://example.com).

### A smaller sub-heading

Use `###` for sub-points under a section.

## Lists

- Bulleted lists look like this
- Markers are accent-coloured
- Nest by indenting two spaces
  - like this

1. Numbered lists
2. work the same way
3. and keep their numbering

A GitHub-style task list:

- [x] Something done
- [ ] Something still to do

## Quotes and code

> A block quote is for somebody else's words.

Inline code is `like this`. A fenced code block keeps monospace on a dark card:

```js
// language after the backticks is optional
export function greet(name) {
  return `hi, ${name}`;
}
```

## Images

Drop the file in `public/blog/` and reference it with an absolute path:

![Always write descriptive alt text](/blog/example.jpg)

For a caption, use raw HTML (Markdown allows it) — you get a centred `<figcaption>`:

<figure>
  <img src="/blog/example.jpg" alt="Describe the image for screen readers" />
  <figcaption>A caption sits centred and muted beneath the image.</figcaption>
</figure>

## Tables

| Method | Path         | Notes           |
| ------ | ------------ | --------------- |
| GET    | `/api/users` | list users      |
| POST   | `/api/users` | create a user   |

## Dividers

Three dashes make a subtle centred divider:

---

End when you're finished. The list, the feed, the sitemap and the search pick
the post up by themselves.
