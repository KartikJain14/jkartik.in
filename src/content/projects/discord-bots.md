---
title: "Discord onboarding bots"
short: "Discord bots"
description: "Every person gets their own invite link, so the bot knows who has joined and sets up their name, roles and channels. One onboarded 1,100+ people."
tag: "Automation"
cover: "/art/discord-bots.png"
source: "https://github.com/MPSTME-ACM/acm-cord"
stack: ["Python", "discord.py", "PostgreSQL", "SQLModel", "SMTP", "Docker"]
role: "Solo"
year: "2024–2026"
status: "In use"
order: 16
---

A few hundred people join a committee's Discord server in one evening. Their usernames are things like `xX_shadow_Xx`. Somebody has to work out who each one is and give them the right roles, one at a time.

Discord tells a bot when someone joins, but not who they are in real life. It does let you see which invite link was used. So these bots make **one invite per person** and email it to them. When that link is used, the bot knows exactly who has arrived, sets their real name, opens the right channels and deletes the link so it can't be passed on.

I've built this for three groups.

## CyberCypher: 1,100 people in teams

[tq-dc-bot](https://github.com/taqneeq/tq-dc-bot) ran the server for CyberCypher, the cybersecurity hackathon at Taqneeq. It onboarded **1,100+ participants**, renamed each with their team and name, and created voice channels for the teams as they were needed.

The obvious design is a role per team. Discord allows 250 roles on a server, which rules that out. Instead each channel lists the members who may enter it, and one organizer role can walk into any of them.

## ACM MPSTME: positions and departments

[acm-cord](https://github.com/MPSTME-ACM/acm-cord) handles the chapter's own team. A new member gets a role for their position, another for their department, a nickname like `[Tech] Name`, and a proper invitation by email. Organizers add people one at a time with a command, or upload a list before anyone has joined.

It runs in Docker with a health check that reports whether it's really connected to Discord, because a bot can be running and deaf at the same time. It replaced [a Java bot](https://github.com/MPSTME-ACM/acm_bot) I wrote the year before.

## The MUN Society

[muncord](https://github.com/munsoc-mpstme/muncord) is the same design with that society's departments and positions.

How the ACM bot fits with everything else the chapter runs is in [the infrastructure write-up](/blog/running-mpstme-acm-on-its-own-infrastructure/).
