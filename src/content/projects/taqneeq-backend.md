---
title: "Taqneeq fest backend"
short: "Taqneeq"
description: "Points, referrals and a live leaderboard for a college tech fest with thousands of visitors. I led the backend."
tag: "Backend"
source: "https://github.com/KartikJain14/qrshooter-backend"
stack: ["Python", "Flask", "Firestore", "JWT", "Vercel"]
role: "Lead backend"
year: 2025
status: "Shipped"
order: 6
---

Taqneeq is the tech fest at NMIMS MPSTME. For its 2025 edition there was a game running across the whole campus: earn credits at stalls and events, spend them, invite friends, climb the leaderboard. I led the backend that kept score.

<figure>
  <img src="/projects/taqneeq-site.jpg" alt="The Taqneeq 18.0 tech-fest website" />
  <figcaption>The fest's website for Taqneeq 18.0, the edition after the one this backend served.</figcaption>
</figure>

## Everyone looks at the leaderboard at once

A ranking of every player is expensive to produce in Firestore, which charges by the document read. With thousands of visitors refreshing it, the bill and the delay both grow with the crowd.

So the ranking is worked out at most once every 45 seconds and saved as a single document. Opening the leaderboard reads that one document. A player's new points can take up to 45 seconds to show, and in a game that lasts days nobody minds.

## Credits behave like money

Only staff accounts can give credits out, and every change is written down with who made it, who received it and when. When someone at a stall says "I had 200 a minute ago", there's a record to look at.

Referrals needed the same suspicion. Each player gets a code, and as soon as a code is worth something, people look for ways to refer themselves.

## Chosen for a few days' life

Players sign in with a code sent to their phone. The service is a small Flask app, one module per area, deployed to Vercel, so there was no server to look after during the fest. For something that had to be built quickly and then switched off, that was the right amount of engineering.
