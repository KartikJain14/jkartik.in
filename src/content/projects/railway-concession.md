---
title: "MPSTME Railway Concession"
short: "Railway Concession"
description: "The official booking portal about 4,000 MPSTME students use to apply for a Mumbai local train concession and collect their certificate on campus."
seoDescription: "See how MPSTME’s railway concession portal handles student applications, collection slots and office workflows with Next.js and PostgreSQL."
coverAlt: "MPSTME Railway Concession office dashboard showing sample bookings and collection counts by time slot"
tag: "Backend"
live: "https://concession.mpst.me"
liveAction: "Open the official concession form"
stack: ["Next.js", "PostgreSQL", "Drizzle ORM", "Nodemailer"]
role: "Maintainer"
year: "July 2026–present"
status: "In active use"
order: 3
---

MPSTME students at NMIMS Mumbai apply online for a railway concession certificate and book a time to pick it up from the college office. They use that certificate to get a discounted Mumbai local train pass.

[Team NeuroTechh](https://neurotechh.mpst.me) built the original portal in 2025. I took over in July 2026 and maintain it with feedback from the college office. In January 2027, I redesigned the student form, the office dashboard and the emails that connect them. The screenshots show the redesigned app with sample data.

## One form, from application to collection

Students fill in their details, course and pass information on one page. The collection timetable shows how many places are left on each day and marks full slots and holidays. A refresh keeps the draft in the current tab, with an option to remember common details on a personal device for next time.

<figure>
  <img src="/blog/railway-concession-slot-booking.webp" alt="MPSTME collection timetable with one selected time, remaining places, full slots and a holiday row" />
  <figcaption>One selection sets both the pickup date and time. Each available slot shows how many places are left.</figcaption>
</figure>

After reviewing and submitting, students see when to come and what to bring. They can save the booking as an image or add it to their calendar. The confirmation email repeats the collection details.

## A dashboard for the college office

The new Collections view groups bookings by date and time slot and shows how many certificates have been picked up. Staff can search the day’s list by name, SAP ID or mobile number. A full SAP ID also finds a booking on another date. The student panel brings the current submission, collection status and history together, and staff can export the visible list to Excel.

If the office handles an out-of-schedule pickup, the system records when the certificate was handed over and keeps the original booking date. The daily report calls out missed pickups and collections that happened on a different day.

## Booking rules the office can change

The server checks collection dates in Indian Standard Time. Office staff can adjust booking lead time, the rolling window, closed weekdays and holidays in Settings. The timetable displays availability and the server checks it again on submission.

I replaced the hosted Supabase client with PostgreSQL through Drizzle ORM and added indexes for the office’s main searches. The portal keeps a current submission and records earlier submissions in a history table. It saves an application before attempting to send its confirmation email.

[Read how the booking rules, records and daily reports fit together](/blog/when-a-form-becomes-infrastructure/).
