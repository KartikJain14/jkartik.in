---
title: "Build a storage engine in Java, step by step"
short: "Build one"
description: "Write a small database engine in plain Java: rows as bytes, a B-Tree index with node splits, deletes, range queries and compaction. Every step runs."
date: 2026-12-30
tag: "Systems"
cover: "/art/bad-db.png"
---

By the end of this you'll have a program that stores rows in a file, finds one by its id without reading the whole file, answers "everything between 40 and 60", survives a restart and cleans up after itself. It takes five small files of plain Java and no libraries.

It's a smaller, tidier relative of [bad-db](/projects/bad-db/), the engine I wrote to learn this. The story of that one, and what's bad about it, is in [what happens between INSERT and the disk](/blog/btree-storage-engine/). This is the version you type in yourself.

You need Java 17 or newer and an empty folder. There's something to run after every step. Run it before you go on.

## Step 1: Turn a row into bytes

A file holds bytes, so the first job is deciding what a row looks like as bytes. Ours has an id, a name and a score:

```java title="Row.java"
record Row(int id, String name, int score) {}
```

And this is the layout we'll write, one row after another:

| Bytes | What |
|---|---|
| 1 | is this row alive? |
| 4 | id |
| 2 + n | name: its length, then the text |
| 4 | score |

The first byte looks pointless now. It's there for deletes, in step 5.

`RandomAccessFile` does the encoding for us. It can also jump to any position in the file, which is the whole reason this will be fast.

```java title="RowFile.java"
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.file.Path;

final class RowFile implements AutoCloseable {
    private static final int MAGIC = 0x524F5753; // "ROWS", so we never open the wrong kind of file
    private final RandomAccessFile file;

    RowFile(Path path) throws IOException {
        file = new RandomAccessFile(path.toFile(), "rw");
        if (file.length() == 0) file.writeInt(MAGIC);
        else if (file.readInt() != MAGIC) throw new IOException(path + " is not a row file");
    }

    /** Adds a row to the end of the file and returns the position where it starts. */
    long append(Row row) throws IOException {
        long offset = file.length();
        file.seek(offset);
        file.writeBoolean(true);
        file.writeInt(row.id());
        file.writeUTF(row.name());
        file.writeInt(row.score());
        return offset;
    }

    /** Reads the row that starts at this position, or null if it was deleted. */
    Row read(long offset) throws IOException {
        file.seek(offset);
        boolean alive = file.readBoolean();
        Row row = new Row(file.readInt(), file.readUTF(), file.readInt());
        return alive ? row : null;
    }
```

`append` returns an **offset**: the position of the row's first byte. Keep that number and you can come back to the row in one jump, however large the file gets.

## Step 2: Read everything back

Rows have different lengths, so there's no way to jump to "row 7". You can only start at the first one and read. When a row has been read, the file is standing at the start of the next.

```java title="RowFile.java"

    interface Visitor { void visit(long offset, Row row) throws IOException; }

    /** Walks the file from the start and hands over every row that is still alive. */
    void scan(Visitor visitor) throws IOException {
        long offset = Integer.BYTES; // skip the magic number
        while (offset < file.length()) {
            Row row = read(offset);
            long next = file.getFilePointer();
            if (row != null) visitor.visit(offset, row);
            offset = next;
        }
    }

    /** Marks a row as deleted. Only its first byte changes. */
    void kill(long offset) throws IOException {
        file.seek(offset);
        file.writeBoolean(false);
    }

    /** Asks the operating system to put everything on the disk, now. */
    void sync() throws IOException { file.getFD().sync(); }

    @Override public void close() throws IOException { file.close(); }
}
```

Save `next` before calling the visitor. If the visitor reads another row, the file moves, and you'd carry on from the wrong place.

Time to run something:

```java title="Step2.java"
import java.nio.file.Path;

class Step2 {
    public static void main(String[] args) throws Exception {
        try (RowFile rows = new RowFile(Path.of("step2.db"))) {
            rows.append(new Row(7, "Asha", 40));
            long ravi = rows.append(new Row(3, "Ravi", 55));
            System.out.println("Ravi starts at byte " + ravi);
            System.out.println(rows.read(ravi));
            rows.scan((offset, row) -> System.out.println(offset + "  " + row));
        }
    }
}
```

```sh
javac *.java && java Step2
```

```text title="output of Step2"
Ravi starts at byte 19
Row[id=3, name=Ravi, score=55]
4  Row[id=7, name=Asha, score=40]
19  Row[id=3, name=Ravi, score=55]
```

Check the 19 by hand. Four bytes of magic number, then Asha's row: 1 + 4 + (2 + 4) + 4 = 15. Run it a second time and you'll see four rows, because the file was still there. That's a database, barely.

## Step 3: Find a key in a B-Tree

To find id 3 we still have to scan. What we want is something that turns an id into an offset: an **index**.

A hash map would do it, and could never answer "ids between 40 and 60" without looking at every entry. A **B-Tree** keeps its keys in order. Each node holds several sorted keys, and between two neighbouring keys there's a child holding everything that falls between them. Because nodes are wide, the tree stays shallow.

The size is set by one number, `T`. A node holds at most `2T − 1` keys. With `T = 3` that's five, small enough to draw on paper.

```java title="BTree.java"
import java.util.ArrayList;
import java.util.List;
import java.util.function.LongConsumer;

final class BTree {
    private static final int T = 3; // a node holds at most 2T - 1 = 5 keys

    private static final class Node {
        List<Integer> keys = new ArrayList<>();
        List<Long> offsets = new ArrayList<>();   // offsets.get(i) belongs to keys.get(i)
        List<Node> children = new ArrayList<>();  // empty in a leaf

        boolean leaf() { return children.isEmpty(); }
        boolean full() { return keys.size() == 2 * T - 1; }

        /** The first position whose key is not smaller than this one. */
        int position(int key) {
            int i = 0;
            while (i < keys.size() && keys.get(i) < key) i++;
            return i;
        }

        boolean has(int i, int key) { return i < keys.size() && keys.get(i) == key; }
    }

    private Node root = new Node();

    /** The offset stored for this key, or null. */
    Long get(int key) {
        Node node = root;
        while (true) {
            int i = node.position(key);
            if (node.has(i, key)) return node.offsets.get(i);
            if (node.leaf()) return null;
            node = node.children.get(i);
        }
    }
```

`position` does double duty. If the key is in this node, that's where it is. If it isn't, the same number is the child to go down into.

## Step 4: Insert, and split full nodes on the way down

New keys always go into a leaf. The question is what to do when the leaf is full.

You split it. The middle key moves up into the parent, and the two halves become neighbours. But the parent might be full too, and its parent. To avoid walking back up, we **split every full node we meet on the way down**. When we reach the leaf, there's room above it all the way.

Here is a full node with the keys 10 to 50 being split:

```text
before      [ 10 20 30 40 50 ]

after             [ 30 ]
                 /      \
         [ 10 20 ]      [ 40 50 ]
```

```java title="BTree.java"

    /** Stores an offset for this key, replacing the old one if there is one. */
    void put(int key, long offset) {
        if (root.full()) {            // the only place where the tree gets taller
            Node old = root;
            root = new Node();
            root.children.add(old);
            split(root, 0);
        }
        Node node = root;
        while (true) {
            int i = node.position(key);
            if (node.has(i, key)) { node.offsets.set(i, offset); return; }
            if (node.leaf()) { node.keys.add(i, key); node.offsets.add(i, offset); return; }
            if (node.children.get(i).full()) { split(node, i); continue; } // this node changed, look again
            node = node.children.get(i);
        }
    }

    /** Splits the full child at position i. Its middle key moves up into the parent. */
    private static void split(Node parent, int i) {
        Node left = parent.children.get(i);
        Node right = new Node();
        int middle = left.keys.get(T - 1);
        long middleOffset = left.offsets.get(T - 1);

        right.keys.addAll(left.keys.subList(T, 2 * T - 1));
        right.offsets.addAll(left.offsets.subList(T, 2 * T - 1));
        left.keys.subList(T - 1, 2 * T - 1).clear();
        left.offsets.subList(T - 1, 2 * T - 1).clear();
        if (!left.leaf()) {
            right.children.addAll(left.children.subList(T, 2 * T));
            left.children.subList(T, 2 * T).clear();
        }

        parent.keys.add(i, middle);
        parent.offsets.add(i, middleOffset);
        parent.children.add(i + 1, right);
    }
```

The `continue` matters. After a split the parent has a new key, and that key could be the very one we're storing. Looking at the same node again covers that case without any special code.

The tree gets taller only when the root splits, so every leaf is always at the same depth. That's all "balanced" means here.

One more method, and it's the one the hash map couldn't give us. To list a range, visit the keys in order and skip every child that can't contain anything in it:

```java title="BTree.java"

    /** Hands over the offsets of all keys from low to high, in order of key. */
    void range(int low, int high, LongConsumer visitor) { range(root, low, high, visitor); }

    private static void range(Node node, int low, int high, LongConsumer visitor) {
        for (int i = node.position(low); i <= node.keys.size(); i++) {
            if (!node.leaf()) range(node.children.get(i), low, high, visitor);
            if (i == node.keys.size() || node.keys.get(i) > high) return;
            visitor.accept(node.offsets.get(i));
        }
    }
}
```

An index that is wrong once in a thousand inserts looks fine in a demo, so don't trust it yet. Put a hundred thousand random keys into it and into Java's own `TreeMap`, and compare:

```java title="Step4.java"
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.TreeMap;

class Step4 {
    public static void main(String[] args) {
        BTree ours = new BTree();
        TreeMap<Integer, Long> theirs = new TreeMap<>();
        Random random = new Random(1);
        for (long n = 0; n < 100_000; n++) {
            int key = random.nextInt(50_000); // plenty of repeats
            ours.put(key, n);
            theirs.put(key, n);
        }
        for (int key = -1; key <= 50_000; key++) {
            if (!java.util.Objects.equals(ours.get(key), theirs.get(key))) throw new AssertionError("key " + key);
        }
        for (int n = 0; n < 1_000; n++) {
            int low = random.nextInt(50_000), high = low + random.nextInt(500);
            List<Long> found = new ArrayList<>();
            ours.range(low, high, found::add);
            if (!found.equals(new ArrayList<>(theirs.subMap(low, true, high, true).values()))) throw new AssertionError(low + " to " + high);
        }
        System.out.println("the same as TreeMap, " + theirs.size() + " keys");
    }
}
```

```text title="output of Step4"
the same as TreeMap, 43233 keys
```

To see that the test is worth something, break the tree on purpose. Change `subList(T, 2 * T - 1)` to `subList(T - 1, 2 * T - 1)` in one place and run it again.

## Step 5: Put the two together

Now the table. It owns a file and an index, and it has one rule: **the file is the truth, and the index is a shortcut to it**. We never save the index. When a table is opened, we scan the file once and build it again.

```java title="Table.java"
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

final class Table implements AutoCloseable {
    private static final long GONE = -1;
    private final Path path;
    private RowFile rows;
    private BTree index;

    Table(Path path) throws IOException {
        this.path = path;
        open();
    }

    private void open() throws IOException {
        rows = new RowFile(path);
        index = new BTree();
        rows.scan((offset, row) -> index.put(row.id(), offset));
    }

    private long find(int id) {
        Long offset = index.get(id);
        return offset == null ? GONE : offset;
    }

    Row get(int id) throws IOException {
        long offset = find(id);
        return offset == GONE ? null : rows.read(offset);
    }

    /** Adds a row, or replaces the one with the same id. */
    void put(Row row) throws IOException {
        long old = find(row.id());
        index.put(row.id(), rows.append(row));
        if (old != GONE) rows.kill(old);
    }

    boolean delete(int id) throws IOException {
        long offset = find(id);
        if (offset == GONE) return false;
        rows.kill(offset);
        index.put(id, GONE);
        return true;
    }

    List<Row> between(int low, int high) throws IOException {
        List<Long> offsets = new ArrayList<>();
        index.range(low, high, offset -> { if (offset != GONE) offsets.add(offset); });
        List<Row> found = new ArrayList<>();
        for (long offset : offsets) found.add(rows.read(offset));
        return found;
    }
```

Three decisions are hiding in there.

**A delete changes one byte.** Taking a row out of the middle of a file would mean moving everything after it. So we flip the "alive" byte and leave the row where it is. That's called a **tombstone**.

**The key stays in the tree.** Removing a key from a B-Tree properly means borrowing from neighbours and merging nodes, and it's the longest part of any textbook on the subject. We store `GONE` as its offset instead. The dead key wastes a little memory until the next step clears it out.

**An update writes the new row before it kills the old one.** If the program stops between those two lines, the file holds both, and the next `open()` lets the later one win. Turn the lines around and the same crash loses the row.

## Step 6: Take out the rubbish

Every update and delete leaves a dead row behind, so the file only ever grows. **Compaction** copies the living rows into a new file and puts it in the old one's place.

```java title="Table.java"

    /** Rewrites the file with only the rows that are still alive. */
    void compact() throws IOException {
        Path fresh = path.resolveSibling(path.getFileName() + ".new");
        Files.deleteIfExists(fresh);
        try (RowFile target = new RowFile(fresh)) {
            rows.scan((offset, row) -> target.append(row));
            target.sync();
        }
        rows.close();
        Files.move(fresh, path, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        open(); // every offset has changed, so the index is built again
    }

    @Override public void close() throws IOException { rows.close(); }
}
```

Look at the order. The new file is complete and on the disk before the old one is touched, and the swap is a single rename. If the power goes out halfway, you still have the old file. bad-db gets this wrong: it empties the original first and then writes the rows back, so a crash in between loses them.

Here's all of it working:

```java title="Main.java"
import java.nio.file.Files;
import java.nio.file.Path;

class Main {
    public static void main(String[] args) throws Exception {
        Path path = Path.of("scores.db");
        Files.deleteIfExists(path);

        try (Table table = new Table(path)) {
            for (int id = 1; id <= 1000; id++) table.put(new Row(id, "player " + id, id % 100));
            table.put(new Row(42, "Asha", 99));
            table.delete(41);
        }

        try (Table table = new Table(path)) { // a new start: only the file is left
            System.out.println(table.get(42));
            System.out.println(table.get(41));
            table.between(40, 44).forEach(System.out::println);

            System.out.println("before: " + Files.size(path) + " bytes");
            table.compact();
            System.out.println("after:  " + Files.size(path) + " bytes");
            System.out.println(table.get(42));
        }
    }
}
```

```text title="output of Main"
Row[id=42, name=Asha, score=99]
null
Row[id=40, name=player 40, score=40]
Row[id=42, name=Asha, score=99]
Row[id=43, name=player 43, score=43]
Row[id=44, name=player 44, score=44]
before: 20912 bytes
after:  20872 bytes
Row[id=42, name=Asha, score=99]
```

Row 41 is gone, row 42 has its new name, the range comes back in order, and all of that was read from a file by a program that had just started.

## What it still can't do

- **Survive every crash.** If the power goes during an `append`, the file can end in half a row, and `scan` will fail with an `EOFException` at the next start. The first repair is to write each row's length and a checksum in front of it, and cut the file off at the first row that doesn't add up. The full answer is a write-ahead log.
- **Promise that a row is on the disk.** `put` returns while the bytes may still be in the operating system's memory. Calling `sync()` after every write fixes that and makes writing much slower. Real databases let many writers share one sync.
- **Hold more keys than memory.** The tree lives in RAM and is rebuilt at every start. Engines like SQLite keep the tree itself in the file, in fixed-size pages.
- **Serve two threads.** There's one file position and everybody would be moving it.

Each of those is a good next project, and the first is the one to start with. Make it crash first: cut the last few bytes off `scores.db`, open it, and look at what you get.

If you'd rather put a query language on top, bad-db has a small one, and [its source](https://github.com/KartikJain14/bad-db) is short enough to read in an evening.
