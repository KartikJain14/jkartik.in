---
title: "lite-mail-mcp"
description: "A self-hosted MCP server that lets an AI assistant send email through your own mail provider. One Go binary, OAuth sign-in, and retries that don't send twice."
seoDescription: "Self-hosted MCP email server in Go: AI assistants send through your own SMTP provider, with OAuth, sending limits, a Sent archive and safe retries."
tag: "AI"
photo: "/projects/lite-mail-dashboard.png"
stack: ["Go", "MCP", "OAuth", "SMTP", "IMAP", "Docker"]
role: "Solo"
year: 2026
status: "Open source"
source: "https://github.com/KartikJain14/lite-mail-mcp"
order: 7.5
---

An AI assistant can write an email, and then you copy it into your mail app. lite-mail-mcp closes that gap without handing your mail to another company. You run it yourself, give it the SMTP login you already have, and connect an assistant that speaks the [Model Context Protocol](https://modelcontextprotocol.io).

It's one Go program with the dashboard built in, and it runs as one Docker container. The assistant gets three tools: send an email, send a batch, and check that the mail server is reachable.

## A retry must not send twice

Email has no undo. If the connection drops after the mail server has taken the message, the assistant doesn't know what happened, and the natural thing for a program to do is to try again.

So a message can carry an **idempotency key**. The server remembers what became of that key for seven days, also across restarts, and a retry with the same key gets the first answer back and sends nothing. Without a key, an identical message is still caught for two minutes.

Sometimes nobody can know whether a message went out. Then the tool answers `unknown`, with the Message-ID to look for in the provider's log. Guessing "failed" there is how people get the same email twice.

## Who may send

The assistant never sees the SMTP password. It signs in with OAuth, you approve it on a consent page, and you can cut off one assistant without touching the others. Access tokens last 15 minutes at most. The SMTP settings are encrypted on disk with AES-256-GCM.

There are limits as well: 60 sends a minute unless you change it, 20 messages in a batch, 100 recipients on a message. An assistant that goes wrong should run into a wall early.

## The copy in your Sent folder

Mail sent by a program often leaves no trace in your mailbox. This one files a copy in the Sent folder over IMAP. If that fails, the copy waits in an encrypted queue and is tried again, after a restart too. The part that does this has no way to send mail, so a retry there can't turn into a second email.

## What it doesn't do

It sends. It can't read your inbox, which keeps a stranger's email from giving your assistant instructions through this door. "Accepted" means your provider took the message, not that it arrived. And it is one instance for one sender, not a mail service for a company.
