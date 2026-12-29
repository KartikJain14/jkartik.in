---
title: "GrouPay"
description: "Billing for housing societies: residents, invoices, payments and an activity log, with each society's books kept apart from the next."
tag: "SaaS"
cover: "/art/groupay.png"
stack: ["TypeScript", "Next.js", "Express", "Drizzle", "PostgreSQL"]
role: "Team project, backend"
year: 2025
status: "Side project"
source: "https://github.com/KartikJain14/groupay"
order: 13
---

Plenty of housing societies collect maintenance through a WhatsApp group and one person's spreadsheet. It works until somebody asks who marked flat 402 as paid. GrouPay gives each society its own ledger, with a record of every change to it.

I worked on the backend: the first database schema, sign-in, and the API routes for the two kinds of administrator. The web app was a teammate's.

## Who can see what

There are three levels. A platform admin creates societies and appoints their admins. A society's admin manages its residents and invoices. Residents open an invoice from a link, with no account needed.

The rule that matters is that one society's admin can never reach another's books. Every request names a society, and the server compares it with the one in the admin's signed session before the route runs. If they differ, the request is refused.

## Built for arguments about money

Changes to residents, invoices and payments go to an activity log with the name of whoever made them. Invoice and payment states are fixed types in the database, so a typo can't invent a new one. The platform admin signs in with a password, and a society's admin with a code sent to their phone.

## What it doesn't do

It doesn't collect money. Payments are recorded by hand after they arrive. Online payment was started and left switched off, because it isn't finished until the provider's confirmations are reconciled against the ledger.
