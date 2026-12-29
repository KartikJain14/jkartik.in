---
title: "The race condition I fixed by accident: building a QR check-in system"
short: "Race condition"
description: "I built Social Conclave's badge scanning alone in under two weeks. The bug that could have fed people twice disappeared while I was chasing something else."
date: 2026-08-03
updated: 2026-12-29
tag: "Backend"
cover: "/art/conc-qr-cover.png"
---

Social Conclave gives every attendee a QR code. They're school students, 12 to 16 years old, and somebody has to build the thing that decides whether a scan means yes or no: at the door, at food, at high tea. In January 2026 that someone was me, on my own, in less than two weeks, mostly after everyone else had gone to sleep.

The result is [conc-qr](/projects/conc-qr/): an Express and TypeScript API, a Postgres database, and a Next.js scanning app that staff ran on their own phones for 500+ delegates. The [source is public](https://github.com/Social-Conclave/conc-qr).

<figure>
  <img src="/blog/conc-qr-login.jpg" alt="conc-qr login screen on a phone - email and access code fields under a Conclave logo" />
  <figcaption>Log in, then pick a day and a checkpoint.</figcaption>
</figure>

I had no one to bounce ideas off, so I did something I don't normally bother with. Before writing a line of code, I wrote out in full sentences who would be using it and how. People call that a prompt now. I call it a spec, and given how short the runway was, it was the only planning I had time for.

## Who's allowed to scan what

Reading a QR code is a solved problem. Deciding who may read it, where, on which day, took more thought. Three staff roles do the scanning, `HOSPI`, `RND` and `MGMT`, plus an admin, and none of them is tied to a checkpoint in the code. There's an access matrix instead, a plain JSON blob stored in Postgres, shaped roughly like this:

```json
{
  "day1": { "FOOD": ["HOSPI"], "DELEGATE_KIT": ["HOSPI", "MGMT"] },
  "day2": { "LUNCH": ["HOSPI"], "HIGH_TEA": ["HOSPI", "RND"] }
}
```

An admin can edit it in the middle of the event: hand a checkpoint to another team, or add one on day two that didn't exist on day one. The scan endpoint compares the caller's role with `matrix[day][accessType]` on every request. It keeps the matrix in memory for five minutes so I'm not asking Postgres on every tap, which also means that with more than one server, a change could take up to five minutes to reach all of them.

Of all the small decisions in this project, that's the one that mattered. Fest logistics change faster than I can push code, so the permissions had to be data and not `if` statements.

<figure>
  <img src="/blog/conc-qr-scanning.jpg" alt="Scan screen showing a phone camera pointed at a QR code badge" />
  <figcaption>Point, scan, done. Every extra second here is multiplied by the length of the queue.</figcaption>
</figure>

It didn't always work first try. Halls were dim, a few stickers got damaged, and staff were trying to keep a line moving. I'd planned for that from the start with a box for typing the ID by hand:

<figure>
  <img src="/blog/conc-qr-manual.jpg" alt="Manual verification input for typing a participant ID by hand" />
  <figcaption>Without this, one bad sticker stalls the whole line.</figcaption>
</figure>

When a scan works, you get a green card:

<figure>
  <img src="/blog/conc-qr-success.jpg" alt="Access granted screen showing a participant name after a successful scan" />
  <figcaption>A real scan against a real badge.</figcaption>
</figure>

## The bug I didn't notice writing

Underneath all of this is one question: has this badge already been used here today? My first pass did the obvious thing. Look it up, and if it's not there, create it. I wrote it without thinking twice. It was maybe the tenth small decision that hour, and my mind was on the next screen.

```ts
const existing = await Scan.findOne({ where: { participant_id, access_type, day } });
if (existing) throw new Error('DUPLICATE_SCAN');
await Scan.create({ participant_id, access_type, day, scanned_by: userId });
```

That's a textbook race condition. Two scans close enough together can both see "not used yet" before either has finished writing. At a real check-in desk, that's two plates of food for one badge, and a row of inconsistent data for me to explain later.

I'd love to say I caught it in review. I found it a few nights later while trying to shave a database round trip off the scan, because I was worried about lag with an actual line forming. The way to make it faster was to drop the lookup and just attempt the insert. A unique constraint on `(participant_id, access_type, day)` would be the thing that says no:

```ts
try {
  return await Scan.create({ participant_id, access_type, day, scanned_by: userId });
} catch (err) {
  if (err instanceof SequelizeUniqueConstraintError) throw new Error('DUPLICATE_SCAN');
  throw err;
}
```

Faster turned out to be correct as well. Postgres won't accept two rows that break the constraint, however close together they arrive, so there's no gap left between checking and saving. The participant ID is a foreign key, so a made-up badge is refused by the same single call.

<figure>
  <img src="/blog/conc-qr-duplicate.jpg" alt="Amber 'Repeat Entry' screen after scanning the same badge twice" />
  <figcaption>Same badge, scanned twice. The constraint doing its job.</figcaption>
</figure>

I'll take that fix. I just wish I'd gone looking for it on purpose. It arrived disguised as a performance tweak, and only afterwards did I notice that it had closed the gap I'd walked straight past the first time.

## How it went

It held. Nobody got fed twice, and nobody got turned away. When a last-minute request came in, along the lines of "can HOSPI also scan high tea on day two", it was two minutes in the admin panel.

What stays with me is the order it happened in. The bug that could have hurt someone's evening got fixed almost by accident, while I was worrying about something else entirely. The safer order is to let the database hold any rule that must never break, and write the code around that. The same idea turned up again in [the booking system we designed at MAL 4](/blog/mal4-hackathon-where-code-was-optional/), where one clinic slot has to go to exactly one patient.
