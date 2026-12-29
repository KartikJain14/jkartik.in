---
title: "MPSTME ACM infrastructure"
short: "ACM servers"
description: "The servers behind a student chapter: app hosting, a mail server 7–9 college committees share, and an inbox for every member. I set it up and still run it."
seoDescription: "The self-hosted platform I run for ACM MPSTME: Coolify app hosting, a Mailcow server shared by 7–9 college committees, and an inbox for every member."
tag: "Infra"
stack: ["Coolify", "Mailcow", "Docker", "Linux", "SPF / DKIM / DMARC", "GitHub Actions", "Python"]
role: "Webmaster, now Chairperson"
year: "2025–present"
status: "In use"
order: 10
---

A student committee changes hands every year, and its passwords tend to leave with whoever set things up. When I became ACM MPSTME's Webmaster in 2025, I moved the chapter onto servers and accounts that belong to the chapter. I'm Chairperson now and I still run them. Several other committees run on them too.

## Hosting

[Coolify](https://coolify.io) does what a paid hosting platform would, on our own server. A push to the chapter's GitHub organization puts an app live. The [chapter's website](https://mpstmeacm.com) and Discord bot run there, along with work for other groups, including the college's [Railway Concession](/projects/railway-concession/) system.

## Mail

This is the part that spread. I set up a Mailcow server and the SPF, DKIM and DMARC records that persuade Gmail to accept what it sends. **7–9 college committees** now use it, and every ACM member gets an address at mpstmeacm.com. Because the server is ours, one more inbox costs nothing extra.

## The members' spaces

[Our Discord bot](/projects/discord-bots/) gives each new member their name, position and department channels as they join. For 2026–27 there's a Minecraft server too. To get in, you link your Minecraft account through the bot, and the bot only exists inside the ACM Discord, so membership is the ticket.

## Who gets the call

Running your own mail server means that when mail stops, it's your problem, whatever else you had planned. That is the real cost of not paying a provider, and any committee thinking of copying this should count it first.

The longer story, including what I learned about getting email delivered, is in [Running MPSTME ACM on its own infrastructure](/blog/running-mpstme-acm-on-its-own-infrastructure/).
