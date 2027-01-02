---
title: "Inside MPSTME’s Railway Concession Portal"
short: "Railway passes"
description: "I redesigned the student form and office dashboard. Here’s how the booking rules, PostgreSQL records and daily reports support the work at the counter."
seoDescription: "How MPSTME’s railway concession portal handles collection slots, same-tab drafts, PostgreSQL submission history and daily reports for the college office."
date: 2026-08-23
updated: 2027-01-02
tag: "Backend"
cover: "/blog/mpstme-railway-concession-form.webp"
coverAlt: "Redesigned MPSTME railway concession form with a Mumbai local train illustration and sample student details"
---

At NMIMS MPSTME in Mumbai, students apply online for a railway concession certificate, then collect it from the college office to get a discounted Mumbai local train pass. About 4,000 students use the portal. [Team NeuroTechh](https://neurotechh.mpst.me) built it, and I took over as maintainer in July 2026.

The January 2027 redesign follows the booking all the way to the counter. Students see which slots have room and leave with a record of their booking. Office staff can find a student quickly and see both when they were booked and when they actually collected.

[Open the official MPSTME concession form](https://concession.mpst.me) to apply. The [project case study](/projects/railway-concession/) gives a shorter tour of the student and office screens. All screenshots here use sample data.

## A collection timetable students can read

The new application is one page, with sections for personal details, course, pass and collection. The collection picker works like a timetable. Days run down the left, time slots run across the top, and each open slot shows how many places are left. A holiday gets a labelled row and a full slot is disabled. Students choose the day and time together, then review their answers before sending.

<figure>
  <img src="/blog/railway-concession-slot-booking.webp" alt="Railway concession booking timetable with a selected January collection slot, available places and full slots" />
  <figcaption>The table shows available places before the student chooses when to visit the office.</figcaption>
</figure>

A draft lives in the current browser tab so a refresh keeps the answers. Reusing details on a later visit is a separate, opt-in setting, with a reminder to leave it off on a shared computer. Once submitted, the booking page puts the date and time first. Students can save it as an image or download a calendar event, even while they’re waiting for the confirmation email.

<figure>
  <img src="/blog/railway-concession-booking-confirmation.webp" alt="Sample booking confirmation with collection date, time, deposit and buttons to save an image or add a calendar event" />
  <figcaption>The confirmation gives students the information they’ll need when they head to the office.</figcaption>
</figure>

## The server checks dates and capacity

Anjali Barmukh and Omkar Gholap, who coordinate the process at MPSTME, helped turn the office’s booking policy into settings staff can change. They can set how much notice a booking needs, how many days are offered at a time, which weekdays and holidays to close, and when the term’s window ends.

The browser fetches the dates and slot counts to build the timetable. Those counts can change while somebody fills in the form, so the server checks the chosen date and checks capacity again before saving. Both the displayed dates and the date validation use Indian Standard Time. If the office closes all seven weekdays, the form shows that bookings are closed.

The redesign also fixed an off-by-one error in the capacity check. With a cap of 30, a slot with 29 other bookings still has one place. At 30 it’s full. An existing booking by the same student doesn’t count against them when the server makes that check.

<figure>
  <img src="/blog/railway-concession-booking-settings.webp" alt="Office settings for booking notice, rolling window, collection weekdays and a preview of open dates" />
  <figcaption>Staff can preview the next bookable dates before saving changes to the collection window.</figcaption>
</figure>

## The dashboard follows the queue

Staff start with a day’s Collections view and can narrow it by slot or collection status. The search box looks across the day by name, SAP ID or mobile number. A full SAP ID can also find a student booked for a different day. Pressing <kbd>/</kbd> focuses search, and the student panel opens with the current booking and its history.

The dashboard lets staff mark a certificate collected and undo that action. The interface updates as soon as they click, then reverses the change and shows an error if the server rejects it. Staff can also export the list they’re looking at to Excel.

<figure>
  <img src="/hire/shots/railway-concession-desktop.webp" alt="Collections dashboard with date navigation, per-slot pickup counts, search and sample student rows" />
  <figcaption>The office can see how far through the day’s queue it is and look up the next student from the same screen.</figcaption>
</figure>

## PostgreSQL keeps the current booking and its history

I moved the data layer off the hosted Supabase client to a PostgreSQL connection through Drizzle ORM. The main table holds the current application for each student. Indexes cover the searches staff actually make, including lookups by SAP ID and filtering by collection date and time slot.

When a student applies again, the current row gives the office the latest information. A separate history table records snapshots from inserts and updates so staff can see what the student submitted earlier. The main record is saved first. Logging a snapshot is a separate, best-effort write.

There are also two dates worth keeping. If a student was booked on Monday and the office makes an exception on Thursday, Monday stays on the booking. The collection timestamp records Thursday. Staff can see both facts, and the Thursday report can explain the extra pickup.

## Confirmation email and the daily report

The server saves the application before it attempts to send the confirmation. If SMTP fails, the student still gets the booking page and can save the details from there. Showing a failed submission after the record is already saved would send the student back to the form and invite a duplicate.

The office’s scheduled email counts who was booked that day and who was marked collected, using the start and end of the day in IST. It lists missed pickups and collections originally scheduled for other dates. A day with no bookings or collections generates no report.

<figure>
  <img src="/blog/railway-concession-office-report.webp" alt="Sample daily email with booked, collected and missed totals and an out-of-schedule pickup list" />
  <figcaption>A separate list accounts for students who collected on a different day from their booking.</figcaption>
</figure>

The college office sees the awkward cases first. A student who says they’ve already submitted might be dealing with a full slot, a missing email or a booking from last month. Listening to what staff need to answer at the counter helped me decide what belongs in the form, what the server should check and what the office needs to see.
