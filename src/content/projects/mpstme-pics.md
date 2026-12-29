---
title: "mpstme.pics"
description: "Photo galleries for campus clubs. I set up the codebase and its deployment, and wrote some of the access-control routes."
tag: "Backend"
cover: "/art/mpstme-pics.png"
stack: ["Node.js", "Express", "TypeScript", "PostgreSQL", "Redis", "Amazon S3", "Docker"]
role: "Setup, deployment & backend features"
year: 2025
status: "Shipped"
order: 17
---

Clubs take thousands of photos at an event, and a month later they're scattered across Drive folders and phones. mpstme.pics gave each club a gallery of its own, with control over who could add to it.

It was a team project. I was there at the start and at the end of the line.

## Day one

I created the repository and its structure: an Express and TypeScript service with Drizzle on PostgreSQL, Redis for caching and S3 for the images. Everyone else's work had a place to go from the first day.

## Every merge after that

I put the app in Docker and set up GitHub Actions and Watchtower, so merged code went live by itself. Nobody on the team had to know how the server worked to ship a feature.

## In between

I also wrote a few of the backend features: photo counts per club, a list of every club for the super-admin, and editable album addresses. A club's admin can change the addresses of their own albums and no one else's. I also renamed "committee" to "club" partway through, which touched the database, the routes and the roles.
