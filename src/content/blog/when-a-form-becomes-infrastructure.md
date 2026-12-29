---
title: "When a form becomes infrastructure: maintaining an official railway concession system"
short: "Railway passes"
description: "About 4,000 students get their train passes through a form I look after. What changes when software becomes official, and someone has to answer for it."
seoDescription: "Maintaining MPSTME's railway concession system for ~4,000 students: booking rules on the server, PostgreSQL history, admin tools and out-of-schedule cases."
date: 2026-08-23
updated: 2026-12-29
tag: "Backend"
cover: "/art/railway-concession.png"
---

The first version of the MPSTME Railway Concession system looked like a form. Students entered their details, selected a date and time, and got a confirmation. It would have been easy to call the job finished there.

It was becoming official, which is a different job.

The [NeuroTechh](https://neurotechh.mpst.me) team built the original. I took over [its maintenance](/projects/railway-concession/) in July 2026, and about 4,000 students now depend on it for discounted train passes. A personal project can fail privately. When this one fails, there's a queue outside an office, and the work of that day doesn't wait for the software.

<figure>
  <img src="/blog/concession-form.jpg" alt="The MPSTME Railway Concession student submission form" />
  <figcaption>What students see: collect the information, check it, say what happens next.</figcaption>
</figure>

## The questions a demo never gets asked

For an unofficial tool, the conversation usually ends at "does it work?" For an official one, it keeps going:

- What happens when a student submits twice?
- When exactly may they collect the slip?
- How does an administrator find one student's record while that student is standing there?
- What if the collection date changes?
- Who helps the person who asks, "I submitted it, but what do I do now?"

Only some of those are software questions. The rest belong to the administration department, the students, and whoever maintains the thing.

So a good part of the work was talking. Anjali Barmukh and Omkar Gholap Sir, who coordinate the process on the college side, explained what the rules are and also why they exist. Booking windows, holidays, blocked records and out-of-schedule collections all came out of those conversations. My part was to turn them into something the server could enforce and the office could change without calling me.

## One set of rules, on the server

Take the collection date. A browser's date picker will happily accept any day. The server has to decide whether that day is valid, given the lead time, weekends, holidays, the last date of the term's process, and which days are currently open. It has to do that in Indian time, wherever the server happens to be.

Those rules used to be written twice, once for the form and once for the server. I moved them into one shared module. The form asks the server which dates are open so that it can guide the student, and the submission endpoint checks again before writing anything:

```js
const bookingSettings = await getBookingSettings();
const result = validateBookingDate(
  formData.collectiondate,
  bookingSettings,
);

if (!result.valid) {
  errors.collectiondate = result.reason;
}
```

An administrator can edit the lead time, the size of the window, the blocked weekdays, the holidays and the final date. The window slides forward by itself, so nobody has to deploy anything in the morning to open a new day.

<figure>
  <img src="/blog/concession-settings.jpg" alt="Railway Concession system settings showing booking rules and blocked SAP IDs" />
  <figcaption>The settings panel. Policy changes happen here, without a code change.</figcaption>
</figure>

## What's true now, and how we got here

One of the first big changes I made was moving the data to PostgreSQL with Drizzle ORM. The database holds student submissions, contact details and the state of a physical handover, and I wanted its structure to be explicit and under our control. The indexes match the searches the office really does: by student, by date, and by date and slot.

```sql
CREATE INDEX IF NOT EXISTS idx_form_submissions_sapid
  ON form_submissions (sapid);

CREATE INDEX IF NOT EXISTS idx_form_submissions_slot
  ON form_submissions (collectiondate, timeslot);
```

A student can submit again later, and an administrator may need to know what changed. So there's one current row for each student, and beside it a history that is only ever added to. The current row answers "what should we do now?" The history answers "how did we get here?" You need both when somebody at the counter says that isn't what they entered.

## The side with the queue

Students use the form for a few minutes. The office runs the whole process from the admin pages, so that's where most of the features are.

Administrators can filter by date and slot, export to Excel, or look up one student by SAP ID and see everything: details, pass information, whether the slip was collected, and every past submission.

<figure>
  <img src="/blog/concession-admin.jpg" alt="Admin dashboard showing synthetic railway concession submissions filtered by date" />
  <figcaption>Built for the person handling the queue: filter, see the important fields, export when a spreadsheet is still needed.</figcaption>
</figure>

<figure>
  <img src="/blog/concession-profile.jpg" alt="Admin student profile showing submission details and collection status" />
  <figcaption>One search answers the student's question, without a hunt across several screens.</figcaption>
</figure>

It also has to fail sensibly. Every admin request carries a token that the server checks, personal details are masked where the full value isn't needed, and an expired session says that it has expired. If an administrator ticks "collected" and the server refuses, the tick comes off again, because a dashboard that shows something the database doesn't believe is worse than a slow one.

## An email must not decide what happened

Students now get a confirmation email with their SAP ID, date, slot and deposit. The order matters. The record is saved first and the email is sent after. If the mail server is down, the student must not see an error that suggests their submission failed, because it didn't, and they'd submit again.

<figure>
  <img src="/blog/concession-confirmation-email.jpg" alt="Synthetic railway concession form confirmation email showing a SAP ID, collection date, and time slot" />
  <figcaption>Something to look back at after the page is closed.</figcaption>
</figure>

The office gets a report every day. A scheduled job calls an endpoint that only it may call, and the day begins and ends at midnight in India, not wherever the server is. The report is built around what someone would do with it: how many were scheduled, who didn't come, who did, and who came on a day that wasn't theirs. If there's nothing to report, no email is sent. People stop opening reports that are usually empty.

<figure>
  <img src="/blog/concession-daily-report-email.jpg" alt="Synthetic daily railway concession collection report email with collection totals and exception lists" />
  <figcaption>The day's exceptions, in a form an administrator can act on.</figcaption>
</figure>

## When someone turns up three days late

On paper the process is simple. Submit, choose a slot, arrive. In practice somebody forgets, or falls ill, and comes back three days later with a reasonable explanation. They still need the slip.

A strict system would refuse, which is easy for the software and miserable for everyone else. A sloppy one would quietly change the date, and the record would now describe something that never happened.

This one keeps the scheduled date and the actual collection separate. The administrator marks the slip as collected, the record keeps the real time, and the daily report lists it as out of schedule. A report that only counted the original schedule would add up perfectly and still mislead the person reading it. People handle the exception, and the system remembers that it was one.

## What I'd tell someone taking over a system like this

Support is where the requirements come from. When a student can't find their record, the cause might be validation, timing, a duplicate, or simply a confusing message. Each has a different fix, and some of the fixes aren't code.

And a feature isn't finished when it's merged. It's finished when the person who has to use it understands it, and knows who to ask when it surprises them. For this one, that's me.

The public system is at [concession.mpst.me](https://concession.mpst.me). All screenshots and emails here use made-up data. If the idea of a rule that holds under pressure interests you, [the QR check-in system](/blog/what-conc-qr-taught-me-about-myself/) has the same problem with a shorter queue and hungrier people.
