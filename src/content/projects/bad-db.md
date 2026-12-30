---
title: "bad-db"
description: "A small database storage engine written from scratch in Java: its own file format, a B-Tree index, compaction and a query language."
tag: "Systems"
cover: "/art/bad-db.png"
stack: ["Java", "B-Tree", "RandomAccessFile"]
role: "Solo"
year: 2026
status: "Personal project"
source: "https://github.com/KartikJain14/bad-db"
order: 7
---

I wanted to know what happens between `INSERT` and the disk, so I stopped reading about databases and wrote one. bad-db keeps a table in a binary file, finds rows through a B-Tree I wrote by hand, and answers a small query language from an interactive prompt.

## One row, from prompt to disk

You type a command in BQL, bad-db's query language, and a tokenizer and parser turn it into a call on the table. An insert checks the row against the schema, refuses a duplicate primary key, and appends the record to the end of the file. The position it landed at goes into the B-Tree. To read that row back, the tree turns the key into a position and the engine seeks straight to it.

Updates never overwrite. The new version is appended and the old one is marked as deleted, which leaves dead rows in the file until `COMPACT` rewrites it with only the live ones.

The tree lives in memory. Opening a table reads the file from start to end and rebuilds it.

## The tree

Inserting into a B-Tree means splitting any full node on the way down, before you need the space. That took me the longest to get right, because an off-by-one in the split still gives correct answers for a while. I drew it out and explained it in [Writing a storage engine from scratch](/blog/btree-storage-engine/), and there's [a step-by-step version](/blog/build-a-storage-engine-in-java/) to type in yourself.

Deletion takes a shortcut: it copies the entries out, drops one and builds the tree again. The result is correct and slow, and a proper B-Tree delete is the obvious next thing to write.

## Why it's called bad-db

It has no write-ahead log and never forces a write to disk. Pull the plug mid-write and the file can end in half a record. It also handles one user at a time. A real engine spends much of its code on exactly those problems, and I understand why much better now that mine doesn't.
