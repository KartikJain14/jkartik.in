---
title: "Certificate portal"
description: "Upload a spreadsheet of names, get every certificate made and emailed. Built by a team at ACM MPSTME; I handled deployment and email."
tag: "Tooling"
cover: "/art/certificate-portal.png"
stack: ["TypeScript", "Next.js", "Elysia", "PostgreSQL", "Drizzle", "Redis", "MJML", "Docker"]
role: "Contributor"
year: "2025–2026"
status: "Shipped"
order: 22
---

The event is over, everyone has gone home, and one person is left with a few hundred names, a certificate template and an evening they won't get back.

This portal does that evening's work. You upload a CSV, choose the design for each kind of certificate, and it renders one per person and emails it to them.

## My part

It was a team build and most of the code is other people's. I worked on what happens after "send":

- **Email.** Sending a few hundred messages with attachments, from a design that has to look right in Gmail and Outlook. The templates are written in MJML for that reason.
- **Deployment.** The Docker setup, and running it on the chapter's own [Coolify server](/projects/acm-infrastructure/).
- **Fixes** along the way.

Every workshop and fest on campus has this same chore. Now it's one upload.
