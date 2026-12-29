---
title: "Rise Academy & eGuru"
short: "Learning apps"
description: "A learning platform built during my internship at VisionRise Technosoft: one backend and one app, on Google Play as two brands."
tag: "Backend & mobile"
live: "https://play.google.com/store/apps/details?id=tech.riseinstitute.app"
stack: ["TypeScript", "Node.js", "Express", "PostgreSQL", "Drizzle", "React Native", "Expo", "FFmpeg", "Google Cloud Storage"]
role: "Software Developer Intern, VisionRise Technosoft"
year: 2026
status: "Live on Google Play"
order: 2
---

[Rise Academy](https://play.google.com/store/apps/details?id=tech.riseinstitute.app) and [eGuru](https://play.google.com/store/apps/details?id=app.eguru.lms) are two apps on Google Play, with different names, colours and students. Underneath they are the same platform, which I built during my internship at VisionRise Technosoft: the API, the database, the app, the video pipeline, and the server it all runs on.

The source belongs to the company, so this page is about what it does and why.

## Selling one platform twice

One React Native codebase produces the Android, iOS and web versions, and eGuru is a rebranded fork of it. That only stays cheap if the shared part is strict. The backend has **more than 260 endpoints in 20 modules**, covering courses, quizzes, payments, certificates, live classes, reports and the rest, with inputs validated by Zod and roles checked on the server throughout.

Students sign in with Google, or with a PIN after confirming their number on WhatsApp. Whatever an admin changes is recorded.

## Making a paid video awkward to steal

For a course business the videos are the product, and an ordinary video file can be downloaded by anyone who finds its address.

Uploads are converted by FFmpeg into short segments encrypted with AES-128. To play them, the app needs a token tied to that viewing session, and the server checks it for **every segment**. The files sit behind signed links that soon expire. PDFs open inside the app, with no download button.

A determined student can still point a phone at the screen. What this removes is the easy copy: a link that works for everyone, forever.

## Live classes and everything around them

I built the first version of live classes on Zoom, with signed webhooks, attendance and recordings, and had Gemini draft a quiz from what was taught. The platform also checks UPI payments, enrols students in bulk, sends push and email notifications, and issues certificates that carry a SHA-256 hash, so a certificate can be checked instead of taken on trust. Small fixes reach phones over the air, without waiting for a store review.

## Keeping it up

I ran the production server as well: Ubuntu, with Coolify for deployments, PostgreSQL, and automatic backups to Google Cloud Storage. In the same months I built the [eguru.app](https://eguru.app) website, and a clickable procurement prototype the company used for a client demo.
