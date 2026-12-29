---
title: "flap"
description: "An arcade game you play over SSH, with wings, second chances and a shared leaderboard. Open a terminal and type: ssh flap.jkartik.in"
tag: "Game"
live: "ssh://jkartik.in"
source: "https://github.com/KartikJain14/flap"
stack: ["Go", "SSH (x/crypto/ssh)", "Bubble Tea", "SQLite", "systemd"]
role: "Solo"
year: 2026
status: "Live over SSH"
order: 4
---

<div class="play-cta"><p class="play-cta-label">Play it now, from any terminal</p><pre><code>ssh flap.jkartik.in</code></pre><p class="play-cta-note">Works with the SSH client already on macOS, Linux and Windows 10/11; <code>ssh jkartik.in</code> reaches the same game. <kbd>Space</kbd> to flap, <kbd>W</kbd> to spend wings on a revive after a crash, <kbd>L</kbd> for the leaderboard, <kbd>Q</kbd> to quit. Connect with an SSH key and the key becomes your account; without one you play as a guest.</p></div>

If your computer has `ssh`, it already has this game. Connect, and a small pixel bird is waiting in your terminal. Everyone who joins gets their own run on the same server, and every score lands on one leaderboard.

<figure>
  <img src="/projects/flap-welcome.png" alt="flap's welcome screen in a terminal: the FLAP title in pixel art, a blue pixel bird, a leaderboard preview with the player's row highlighted, and flap.jkartik.in in the status bar" />
  <figcaption>The welcome screen, drawn entirely in text. Half-block characters give square pixels and twice the vertical resolution.</figcaption>
</figure>

## Wings and second chances

Every 15th pipe has a pair of white angel wings glowing gold in its gap. Touch them to collect a wing; just passing the pipe doesn't count.

You start with 3 wings. After a crash, you have 5 seconds to press **W** and spend wings to continue the same flight, or **Space** to save the run and start fresh. Revives cost 1, 2, 4, 8… wings within a run, resetting to 1 for each new flight. A revive gives you a countdown and 3 seconds in which nothing can hit you, enough to find your rhythm again.

Wings stay with your SSH key between visits; guests keep them for their session.

## Your terminal is only the screen

Your computer sends key presses and nothing else. The server runs the game 60 times a second and sends back only the characters that changed. Scores are counted there too, so there is no client to cheat with.

It draws in full colour, 256 or 16 colours depending on what your terminal can show, with a plain ASCII mode for very old ones. Distances don't depend on the size of your window, so resizing changes nothing, and a very wide window gets bars at the sides so that nobody sees further ahead than anybody else.

If you connect with an SSH key, that key is your account. The server keeps only an HMAC of it, because public keys are listed openly on GitHub and a leaked database shouldn't tell anyone who has been playing. If your connection drops in the middle of a run, the score is still saved, once.

<figure>
  <img src="/projects/flap-nightfall.png" alt="flap gameplay at night: a blue pixel bird between green pipes under a moon, with a score of 52" />
  <figcaption>The sky changes as your score climbs, and the game speeds up a little with every point.</figcaption>
</figure>

## An SSH server that lets everyone in

Putting an SSH server on the public internet and inviting strangers is the opposite of the usual advice, so the game had to be boring to attack. It runs on its own SSH server built on Go's `x/crypto/ssh`, which accepts one thing: a terminal session that starts the game. Commands, file transfer and port forwarding are refused, and nothing in the program can run a command at all.

Connection limits, per-IP rate limits and temporary bans are checked before any cryptography, so an abusive client costs a socket and little else. In a load test with the repo's own load generator, a burst of 300 simultaneous connections was almost entirely turned away by those limits, and repeat bursts didn't grow memory or file descriptors. It runs as an unprivileged systemd service with no capabilities and a read-only filesystem apart from its data directory.

I wanted a small project where the fun part and the security part were the same part.
