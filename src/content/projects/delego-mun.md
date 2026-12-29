---
title: "Delego, the Mumbai MUN app"
short: "Delego"
description: "The delegate app for Mumbai MUN, used by 600+ delegates. I worked on its FastAPI backend for the 2024–25 editions."
tag: "APIs"
source: "https://github.com/munsoc-mpstme/mundra"
stack: ["FastAPI", "SQLite", "JWT", "Flutter", "QR"]
role: "Backend, 2024–25 editions"
year: "2024–2025"
status: "Shipped"
order: 5
---

A Model UN conference is a few hundred people in formal wear asking where their committee room is. Delego puts the answer on their phones: schedule, study guides, venue and a personal QR code, in one Flutter app for Mumbai MUN. The 2024–25 editions shipped to the App Store and Play Store for **600+ delegates**.

I worked on the API behind it, a FastAPI service called `mundra`, as part of the MUN Society's technical team.

## What I built

- **Scanning and meals.** Every delegate has a QR code. I added the scan endpoints and the volunteers' web page for marking a meal as taken, so they can see at once whether a badge has already had lunch.
- **Password reset by email.** A delegate who forgets a password on the morning of the conference gets a link, not a queue at the help desk.
- **Schedules that can change late.** Rooms and session times come from the server, so an organizer can move a session without waiting for an app-store review.
- **The API documentation** the app developers and later teams worked from.

## Built for one weekend

A conference happens on its date whether or not the backend is ready. Sign-in and reset are rate-limited, organizers can export lists as CSV, and an admin can download a backup of the whole database at any point in the weekend.

The app has since been taken over by the next team, and the current edition is their work.
