---
title: "Event registration platform"
short: "Event registration"
description: "Paid registration for ACM MPSTME's coding program, from checkout to the door. A ticket is issued only when the payment provider confirms it."
tag: "Payments"
cover: "/art/event-registration-platform.png"
stack: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "Cashfree", "QR", "Nodemailer"]
role: "Co-lead, full-stack"
year: 2025
status: "Shipped"
order: 12
source: "https://github.com/MPSTME-ACM/pfe-regi"
---

Someone pays for a seat, and their train goes into a tunnel before the success page loads. The money has left their account. As far as a careless website knows, nothing happened.

Programming For Everyone is ACM MPSTME's coding program, and I co-led the system that sells its seats. My share was the payment confirmation, the ticket emails, the database and the admin sign-in.

## The browser doesn't get a vote

When a payment clears, Cashfree sends our server a signed message. The server checks the signature with a secret only the two of us have, and only then marks the seat as paid, creates the ticket and emails it. The success page is there to reassure people. Closing the tab early changes nothing, and visiting the success page without paying gets you nothing.

## From inbox to door

The ticket is a QR code. At the entrance, volunteers scan it, and scanning the same one again shows that it's already in without counting it twice.

Organizers have a dashboard for sales and attendance. Registrations are also copied to a Google Sheet, because that's where the rest of the committee works, and a tool nobody opens doesn't help them.

The program took registrations from about **500 learners** in its largest edition, and the team has kept extending the system since.
