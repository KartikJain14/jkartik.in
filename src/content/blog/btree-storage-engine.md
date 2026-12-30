---
title: "Writing a storage engine from scratch: what happens between INSERT and the disk"
short: "Storage engine"
description: "I built a small database engine in Java to open the black box: records at byte offsets, a hand-written B-Tree, deletes that don't delete, no crash safety."
date: 2026-04-16
updated: 2026-12-29
tag: "Systems"
cover: "/art/bad-db.png"
---

You can use databases for years and never picture what happens between `INSERT` and the disk. I got tired of the black box, so I wrote one.

[bad-db](/projects/bad-db/) is a small storage engine in plain Java. It has its own file format, a B-Tree index I implemented node splits and all, deletes, compaction, and a tiny query language on top. It's named honestly. Follow one row through it and you'll meet most of the ideas a real engine is built on, and the big one it's missing.

## A file is only bytes

A database file has no rows in it. It has bytes, and *you* decide what they mean. bad-db writes each record by turning it into bytes, appending them to the end of one file, and remembering the position where they started. To read the record, it goes back to that position and decodes. Java's `RandomAccessFile` can jump to any byte, so this is one step however large the file is.

```java
// bad-db's actual read path: look the key up, get an offset, seek, read (Table.java)
public Record searchByPrimaryKey(int key) throws IOException {
    Long offset = index.search(key);
    return offset == null ? null : fileManager.readRecord(offset, schema);
}
```

The second line is the interesting one. Given a primary key, how do you know the position *without reading the whole file*?

## Why a B-Tree

You could scan: read everything and check each key. That gets slower with every row you add. You could keep a hash map from key to position, which is fast for one key and no help for "every id between 40 and 60".

A **B-Tree** keeps its keys sorted and stays shallow, so finding one key takes a few steps and walking through them in order is possible too. In bad-db it maps each primary key to a byte offset. Mine lives entirely in memory. A production database stores the tree itself in fixed-size pages on disk, which is a harder problem than the one I solved.

<figure>
  <picture>
    <source media="(max-width: 640px)" srcset="/blog/diag-bad-db-m.png" />
    <img src="/blog/diag-bad-db.png" alt="Read path: a BQL query is parsed, the key is looked up in the in-memory B-Tree, which gives a byte offset, and one seek reads the record from the file." />
  </picture>
  <figcaption>Reading one row. The tree turns a key into a byte offset, and the file is touched once.</figcaption>
</figure>

## Splitting a node before you need to

Insertion is where I learned the most. A node may hold at most `2t − 1` keys. The trick is that you never insert into a full node. If the next node on your way down is full, you **split it first** and push its middle key up into the parent, which is guaranteed to have room because you did the same thing there a step earlier. The tree only ever gets taller at the root, so every branch stays the same length.

```java
// bad-db's real splitChild — the upper half and the median leave the full node (BTreeNode.java)
public void splitChild(int i, BTreeNode y) {
    BTreeNode z = new BTreeNode(y.t, y.leaf);
    for (int j = 0; j < t - 1; j++) {        // upper t-1 keys (and their offsets) -> new sibling z
        z.keys.add(y.keys.remove(t));
        z.values.add(y.values.remove(t));
    }
    if (!y.leaf) {                            // and their children too, if this isn't a leaf
        for (int j = 0; j < t; j++) z.children.add(y.children.remove(t));
    }
    children.add(i + 1, z);
    keys.add(i, y.keys.remove(t - 1));        // the median key rises into this (parent) node
    values.add(i, y.values.remove(t - 1));
}
```

`remove(t)` is called again and again with the same index because each removal shifts the rest of the list down by one. Get that subtly wrong and you have an index that reads fine until, one insert later, it doesn't.

## Deleting without rewriting the world

Removing a record's bytes from the middle of a file would mean moving everything after it. So bad-db does what many engines do and writes a **tombstone**: one byte in front of the record flips from live to dead. Reads skip it. The space is wasted for now.

An update is the same move twice. The new version is appended, then the old one is marked dead.

The waste has to be collected eventually. **Compaction** gathers the live records and rewrites the file with only those in it, then rebuilds the index, because every offset has changed.

My tree isn't as tidy on the way out as on the way in. A proper B-Tree delete borrows from neighbours and merges nodes. Mine copies all the entries out, drops one, and builds a new tree. The answer is right and the cost is far too high, and I'd fix that before adding anything else.

<div class="admonition warning">

**The file is the truth and the index is a shortcut to it.** The tree is never saved. Every time a table is opened, bad-db reads the file once and rebuilds it. That's slow for a big file, but the index can't quietly disagree with the data.

</div>

## What makes it bad

bad-db is single-threaded and has **no write-ahead log**. A real engine first records what it's about to do, forces that note onto the disk, and only then touches the data. After a crash it reads the notes and finishes or undoes the work.

Mine just writes, and never even asks the operating system to flush. Cut the power during an insert and the file can end in half a record. Cut it during compaction and it's worse, because my version empties the original file before writing the live records back. A careful one would write a second file and swap them at the end.

That's exactly why it was worth building. You don't feel what a write-ahead log is for until you've written the engine that lacks one, and can point at the line where the data would go missing.

The full engine, with its query parser and prompt, is [on GitHub](https://github.com/KartikJain14/bad-db). To write one yourself, there's [a step-by-step version](/blog/build-a-storage-engine-in-java/). For the same lesson from the other side, where I lean on Postgres to keep a promise my own code couldn't, there's [the race condition I fixed by accident](/blog/what-conc-qr-taught-me-about-myself/).
