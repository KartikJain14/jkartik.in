---
title: "Custom Software and Web Apps for Businesses"
heading: "Custom software and web apps"
description: "Custom software for businesses: bookings, approvals, dashboards and reports behind a login. One system I look after is used by ~4,000 students."
lead: "For work that is spread over a spreadsheet, a form and a WhatsApp group. I build the software your staff or customers log in to, and the database and server behind it."
short: "Custom software"
note: "Bookings, approvals, dashboards"
type: "Custom web application development"
need: "A web app or portal"
order: 2
projects: ["railway-concession", "groupay", "ghostshare"]
workTitle: "Used by people with a job to do"
work:
  - site: railway-concession
    text: "Students apply for discounted train passes and book a day to collect them. The college office searches, marks slips as collected, exports to Excel and gets a report by email every day. The NeuroTechh team built the original in 2025. I took it over in July 2026 and look after it alone."
  - site: elev8
    text: "Sign-ups, player checks, a live auction, fixtures and scores in one app. For every player, the server works out the most each team can bid and still fill its squad, and refuses anything above it."
faq:
  - q: "How much does a custom web app cost?"
    a: "What moves the price most is how many kinds of user there are, whether money goes through it, and which other systems it has to talk to. After a 15-minute call you get a written scope with one fixed price and a timeline, and nothing starts until you agree to it."
    more: { text: "What moves the price", href: "/hire/website-cost/#what-moves-the-price" }
  - q: "What is the difference between a website and a web app?"
    a: "People read a website. They log in to a web app and do something there: book a slot, approve a request, upload a file, look up an order. It keeps what they did and shows each person only what they should see. Both open in a browser, and one address can hold both."
  - q: "Can you build a booking system or a CRM?"
    a: "A booking system, yes. The concession office at my college runs on one: slots, closed days and a limit on how many people fit in each. For a CRM, try a ready-made one first. Building makes sense when your way of working doesn’t fit into it."
  - q: "Can you take over an app someone else built?"
    a: "Yes. The railway concession system at my college was built by another team and I run it now. It starts with reading the code, checking the server, the accounts and the backups, and telling you what state it is in."
  - q: "Do we own the code?"
    a: "Yes. The code is yours, and the domain, hosting and accounts are set up in your business’s name. Another developer can pick it up from there."
  - q: "Will it work on phones?"
    a: "Yes. It runs in the browser, so it works on a phone, a tablet and an office computer without installing anything."
  - q: "How do you keep our data safe?"
    a: "Every request is checked on the server against what that person is allowed to do, private data stays out of public pages, and there are backups you can restore from. I also test other people’s apps for security problems, so I know where they usually are."
  - q: "How long does it take?"
    a: "It depends on the scope, and the timeline is written into the proposal. A first version that does the main job well is quicker to build, and it teaches you what the second one needs."
---

## A factory that kept its spreadsheet

Graphite Foils India plans each month’s production in Excel. The dashboard I built for them starts from that file. A supervisor uploads it, the app lists the rows that look wrong, and once the plan is published the televisions on the shop floor show it. If the connection drops, a screen keeps showing the last schedule it had.

The planning stays in a tool they already know. The app does the part Excel can’t.

## What usually goes into a web app

- **Logins and roles.** Who can see, change, approve and export. The server checks it every time, so a hidden button is never the only thing in the way.
- **Your rules, in one place.** On the concession system, the office sets the closed days and how many people fit in a slot, and the server applies them.
- **Exceptions.** People come late, cancel, or type the wrong thing. It gets recorded as what it was, with the history kept.
- **Reports**, by email, on a screen or as an Excel file.
- **Hosting and backups**, in your name.

## Rent it if you can, build it if you can’t

For accounts, payroll or a basic shop there is software you can pay for by the month, and it will cost you less than anything I write.

Building makes sense when no tool fits the way you work, when you pay for several and copy data between them, or when the app is the thing you sell. If something you can rent would do, I’ll say so on the call.

## What it’s built with

Mostly TypeScript, with Next.js or React for the screens, Node.js behind them and PostgreSQL for the data. Python where it suits the job better. These are common choices, so whoever looks after the app next will know them.

If you have a front end already and need only the API, I do that too. The largest I’ve built has more than 260 endpoints and runs [two learning apps](/projects/white-label-lms/). On that platform Gemini also drafts a quiz from each class, which stays a draft until the teacher publishes it. That is roughly how I like AI features to work: they do the first pass, and a person decides.

For something people keep on their phone, see [mobile apps](/hire/mobile-app-development/). For registrations and check-ins, see [event websites](/hire/event-websites/).
