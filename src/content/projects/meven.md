---
title: "meven"
description: "In development: one online application to replace the paper trail behind every room, canopy and guest pass a college committee asks for."
tag: "Backend"
cover: "/art/meven.png"
stack: ["TypeScript", "Next.js", "Express 5", "PostgreSQL", "Redis", "Cloudflare R2", "Docker"]
role: "Solo"
year: 2026
status: "In development"
order: 14
---

<div class="admonition info">

**Not in use yet.** This page describes what I'm building, and it will change.

</div>

To run an event at MPSTME, a student committee needs signatures. A classroom, a canopy outside, a guest speaker at the gate: each request goes on paper to a faculty mentor, then an institutional approver, then the office that allots the space, and sometimes the Joint Registrar. If a sheet goes missing, so does the record of who agreed to what.

meven puts that on a website and leaves the order of approval exactly as it is. The people who sign today still decide, in the same sequence.

## One form for the whole event

A committee fills in one application for everything it needs, under one reference number. The office asked for this. The first version had five separate forms, one for each kind of request.

Each part is still decided separately, so the rooms can be approved while the canopy is under discussion. At the end there is a numbered permission document, and a history of every decision with a name and time beside it.

## Under it

The site is in Next.js and the API in Express 5, with a separate worker for email and other slow jobs. PostgreSQL holds everything that matters. Redis only runs the queue and the rate limits, so losing it means some work is retried and no application is lost. What each person may do is checked on the server, whatever the page shows them.
