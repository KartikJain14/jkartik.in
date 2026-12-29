---
title: "GhostShare"
description: "Share notes and files in an encrypted room that needs no account and deletes itself. The server stores only ciphertext."
tag: "Applied crypto"
live: "https://share.jkartik.in"
stack: ["TypeScript", "Next.js", "Fastify", "Socket.IO", "PostgreSQL", "Redis", "Cloudflare R2"]
role: "Solo, full-stack"
year: 2026
status: "Live"
featured: true
order: 1
---

Send someone a config file or a scan of an ID over chat and a readable copy stays there until somebody remembers to delete it. GhostShare is a room for that kind of sharing. You pick a password, the other person types the same one, and you both see the same notes and files, live. After a day, three days, a week or a month, the room deletes itself.

## What the server is left holding

Everything is encrypted in the browser before it is uploaded. The key is derived from the room password with Argon2id and used with AES-256-GCM, so the database and the storage bucket hold only ciphertext. File names are encrypted too. The key itself is never sent.

**The weak point is joining.** Your browser sends the room password to the server, which uses it to find the room and keeps only an HMAC of it. Someone who steals the database or the bucket gets nothing readable. Someone who controls the running server could record passwords as they arrive and derive the keys. Closing that gap means deriving two separate values in the browser, one to find the room and one to encrypt with, and sending only the first.

I go through the protocol and its limits in [the article about GhostShare's encryption](/blog/zero-knowledge-sharing/).

## Big files on a small server

Files are cut into 5 MiB chunks, encrypted, and uploaded four at a time straight to Cloudflare R2 through short-lived signed URLs. The app server hands out the URLs and never carries the bytes. If an upload is interrupted, the browser asks which chunks already arrived and sends the rest.

## Edits that survive a dropped connection

Changes reach everyone in the room over Socket.IO, with Redis behind it so more than one server can share a room. Go offline and your edits wait in IndexedDB until you're back. An hourly job removes expired rooms and any chunks an abandoned upload left behind.

## Still open

A room has one key for its whole life. Anyone who learned the password an hour ago can still read the room now, and the only way to shut them out is to delete it and start another. Changing the key when someone leaves would mean re-encrypting what's already there, and I haven't built that.
