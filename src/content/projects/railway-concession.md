---
title: "Railway Concession"
description: "The official system ~4,000 MPSTME students use to apply for discounted train passes. I took it over in 2026 and maintain it on my own."
tag: "Backend"
live: "https://concession.mpst.me"
stack: ["Next.js", "PostgreSQL", "Drizzle ORM", "Nodemailer"]
role: "Maintainer"
year: "2026–present"
status: "In active use"
order: 3
---

Students in Mumbai can travel by train at a discount, if their college vouches for them. At MPSTME that means filling in a form, choosing a day, and collecting a signed slip from the office. About **4,000 students** do it through this website.

The [NeuroTechh](https://neurotechh.mpst.me) team built the original in 2025. I took it over in July 2026, and I look after it alone, working with the people in the college office who use it every day.

## What was wrong with the dates

The rules for which days were open used to exist twice, once in the form and once on the server, and the two could disagree. They also depended on whatever time zone the code happened to be running in. Now there is one set, applied by the server in Indian time, and the office can change it: how far ahead you may book, which weekdays are closed, which days are holidays, and how many people fit in a slot. The form asks the server and shows the answer.

## What the office needed

Most of what I've added is for the other side of the counter:

- search by date or by student, with everything that student has ever submitted
- marking a slip as collected, including on a day it wasn't due
- a report by email every day, including slips collected on a different day from the one booked
- blocking an ID that misuses the form, and exporting to Excel

Students now get a confirmation by email. I also replaced the hosted Supabase client with PostgreSQL through Drizzle, and updated dependencies with known vulnerabilities.

## Exceptions are the job

People miss their slot, turn up late, or type the wrong station. The office deals with that whether or not the software admits it. I'd rather the system show an exception clearly than hide it, so a late collection is recorded as late and a changed submission keeps its history.

I wrote about taking responsibility for something this many people rely on in [When a form becomes infrastructure](/blog/when-a-form-becomes-infrastructure/).
