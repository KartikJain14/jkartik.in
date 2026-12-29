---
title: "conc-qr"
description: "QR check-in for a 500-delegate conference, built in under two weeks. The permissions can change mid-event and no badge counts twice."
tag: "Backend"
cover: "/art/conc-qr.png"
stack: ["TypeScript", "Express", "Next.js", "PostgreSQL", "Sequelize", "JWT"]
role: "Solo, full-stack"
year: 2026
status: "Used at the event"
source: "https://github.com/Social-Conclave/conc-qr"
order: 9
---

At Social Conclave, one badge is scanned again and again: at registration, at lunch, at high tea, at the evening show. Each scan asks the same two things. Has this person already been here, and is this volunteer allowed to say so? conc-qr answered both for **500+ delegates** in January 2026. I built it alone in under two weeks.

## Two volunteers, one badge

Two people scan the same badge at the same moment. If the app checks first and saves second, both checks can say "not yet" and the delegate eats twice.

So the app doesn't check. It tries to save the scan and lets PostgreSQL decide, with a unique rule on participant, checkpoint and day. If the row goes in, the scan is good. If the rule refuses it, the badge was already used. If the participant doesn't exist, a foreign key refuses it for a different reason, and the volunteer sees a different message. One database call covers all three.

## Changing the plan at lunchtime

Who may scan what is stored as data: for each day and checkpoint, the roles allowed to run it. There are three staff roles, for hospitality, registration and management, and an admin who can edit the table from a page while the event is running. When the hospitality team needs help at the food counter, that's a click. No code changes and nothing restarts.

## Scanning on whatever phone they have

Volunteers used their own phones. The web app reads badges with the camera, and there is a box for typing the ID when a sticker is torn or the hall is too dark.

## Its limit

Permissions are kept in memory for five minutes so that a scan never waits for them. That is fine for the single container it ran in. With two, a change made on one would take up to five minutes to reach the other, and the permissions would need to live somewhere shared.

I wrote about building it, and what it showed me about how I work, in [this post](/blog/what-conc-qr-taught-me-about-myself/).
