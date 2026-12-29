---
title: "captr"
description: "Give it a topic and it turns YouTube videos into an illustrated research document you can read and then ask questions about."
tag: "AI"
cover: "/art/captr.png"
stack: ["Python", "FastAPI", "Gemini", "yt-dlp", "FFmpeg", "MongoDB", "Next.js"]
role: "Team project"
year: 2025
status: "Side project"
order: 18
---

Learning a topic from video means scrubbing through hours of it to find the ninety seconds you needed. captr is a team project that does the scrubbing: name a topic, and it returns a written document with the relevant frames in it.

## From a topic to a document

1. **Search.** Gemini turns the topic into YouTube queries.
2. **Transcribe.** Results are fetched with yt-dlp and turned into text.
3. **Find the moments.** The transcript is used to pick the timestamps worth keeping.
4. **Take the pictures.** FFmpeg pulls a frame at each of those timestamps, so a diagram drawn on screen survives into the document.
5. **Write it up.** Text and frames become one Markdown document, and you can chat with it for follow-up questions.

The language model is only used where judgement is needed, for choosing what to search and what matters. Ordinary tools do the rest, which makes a bad result easier to trace to a step.

Around the pipeline is a normal web app: sign-in, email through Resend, saved documents in MongoDB, and a Next.js interface.

## Where it falls short

Frames are chosen by time alone. A lecturer who leaves one slide up for ten minutes can fill the document with near-identical pictures. Comparing each frame with the last one kept would fix most of it.
