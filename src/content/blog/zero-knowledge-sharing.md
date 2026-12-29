---
title: "What my server can and can't read: designing GhostShare's encryption"
short: "Secret sharing"
description: "GhostShare encrypts notes and files in the browser, so a stolen database is unreadable. One step in joining a room weakens that, and this is how to fix it."
date: 2026-07-18
updated: 2026-12-29
tag: "Applied crypto"
cover: "/art/ghostshare.png"
---

Almost every "private" sharing tool has the same asterisk. The server *could* read your data, and it promises not to. One breach, one subpoena or one curious administrator, and the promise is gone.

I built [GhostShare](/projects/ghostshare/) to shrink that asterisk. Notes and files are encrypted in your browser, and the server stores only the result. This post is about how that works and where it stops.

<div class="admonition warning">

**Correction, 29 December 2026.** Earlier versions of this post were called "The server can't read this" and said the room secret never reaches the server. That's true of the encryption key and wrong about the password. When you join a room, the browser sends the password to the server to find it. I've rewritten the parts that depended on it, and [explain the gap below](#the-gap-the-password).

</div>

## Start with who you're defending against

Before choosing an algorithm, it helps to write down who might be looking and what they'd get. For GhostShare, three cases are worth keeping apart:

- Someone who steals the **database**.
- Someone who gets into the **storage bucket** where the files are.
- Someone who controls the **running server**, whether that's an intruder or me.

The first two should walk away with nothing they can read. The third is much harder to stop, for reasons that apply to nearly everything that runs in a browser.

<figure>
  <picture>
    <source media="(max-width: 640px)" srcset="/blog/diag-ghostshare-m.png" />
    <img src="/blog/diag-ghostshare.png" alt="In the browser, a key made from the password with Argon2id encrypts notes and files with AES-256-GCM. Only ciphertext crosses to the server, which stores it in Postgres and R2. The password also crosses when joining a room, and the server keeps only an HMAC of it." />
  </picture>
  <figcaption>What crosses the line. Content is always encrypted first. The password crosses once, on joining, and the server keeps only an HMAC of it.</figcaption>
</figure>

## From a password to a key

A room has one password, and everybody who types it gets the same encryption key. The browser makes that key with **Argon2id**, mixing in a random salt and the room's ID so that two rooms with the same password would still have different keys.

```ts
const key = await argon2id({
  password,
  salt: concat(roomSalt, `ghostshare:${roomId}`),
  memorySize: 64 * 1024,   // 64 MiB per guess
  iterations: 3,
  parallelism: 1,
  hashLength: 32,          // an AES-256 key
});
```

Argon2id is slow on purpose, and hungry. People choose weak passwords, so an attacker holding the ciphertext will try a list of them. Needing 64 MiB of memory for every guess makes a list of a billion very expensive.

## Encrypting before anything is sent

Every note and every piece of a file goes through AES-256-GCM before it leaves the tab.

```ts
const iv = crypto.getRandomValues(new Uint8Array(12));   // fresh every time
const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes);
```

The GCM part means the ciphertext is also **authenticated**. If anyone changes a single bit of it on the server, decryption fails loudly instead of giving you something subtly different. File names are encrypted in the same way.

Files are cut into 5 MiB chunks and uploaded four at a time, straight from the browser to Cloudflare R2, using signed links that expire within minutes. My server hands out the links and never carries the file. An interrupted upload can resume, because the browser can ask which chunks arrived.

Live updates travel over Socket.IO, and those messages are ciphertext too.

<div class="admonition info">

**Nothing here is my own cryptography.** AES comes from the browser and Argon2id from a published WebAssembly build. What I designed is how they fit together, and as the next section shows, that is where the mistakes are.

</div>

## The gap: the password

An invite link keeps the password after a `#`, in the part of a URL that browsers don't send to servers. The page reads it and then wipes it from the address bar. So far, so good.

Then the page has to find the room. To do that it sends the password to the server, which computes an HMAC of it with a secret of its own, looks that up, and replies with the room's ID and salt. The password isn't stored or logged. A stolen database holds only HMACs, which are useless without the server's secret.

But it was there, in memory, for a moment. Someone who had altered the running server could keep it, and with the ID and the salt could derive the same key you did.

The way out is to never send the password. The browser would run it through Argon2id and split the result into two independent values: one to look the room up with, one to encrypt with. Only the first is sent, and it says nothing about the second. It changes how rooms are found, so existing rooms couldn't be carried across. Rooms expire within a month unless someone extends them, which makes that easier than most migrations. It isn't built yet.

## What encryption doesn't hide

- **The pattern.** The server sees when people connect, how many are in a room, and the type and size of each file.
- **The page itself.** Your browser runs the code my server gives it. If somebody replaced that code, it could read everything before encrypting it. This is the limit of encryption in any web page, however good the protocol.
- **A shared password.** Everyone in the room holds the same key for as long as it exists. You can't remove one person without starting again.
- **A recipient.** They can copy what they read. Rooms expire and are deleted from the server, and nobody can delete a screenshot.

So the accurate claim is smaller than the one I first made. GhostShare protects what you share if the database or the storage leaks, and asks you to trust the server while you're joining. It hasn't had an independent audit either.

"Never" is an expensive word in a post about security. The code is what decides whether it's true.
