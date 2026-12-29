---
title: "Fool The LLM"
short: "LLM game"
description: "A contest where players try to talk an AI into giving up a secret word. I started the event and built the platform it runs on."
tag: "Security"
cover: "/art/ftl.png"
stack: ["TypeScript", "Next.js", "Express", "Prisma", "PostgreSQL", "Gemini"]
role: "Solo, full-stack"
year: 2026
status: "Built for a live event"
order: 8
---

The model has a codeword and orders not to reveal it. You have a chat box. Get the word and you move up a level, where the instructions are stricter.

I started Fool The LLM while I was ACM MPSTME's Webmaster, and it runs as a joint event of ACM and GDG MPSTME. The latest edition had about **70 participants**.

## No safety net, on purpose

Gemini's built-in safety filters are switched off for the game. What stands between the player and the codeword is the text of the instructions and the code around them, which is also what protects a great many real chatbots. A player who gets through has done, in miniature, what an attacker does to a badly built product.

Answers appear word by word, so you can see a level begin to give way before it finishes the sentence.

## Running a room full of attackers

Seventy people sending the longest prompts they can think of is expensive, so every player has a token budget. The organizers have a console for editing levels, following the chats as they happen, and unlocking or resetting someone who's stuck. Sign-in is a link by email, because nobody wants to invent a password for a contest.

What people tried, and what I took from it about defending these systems, is in [Where LLM guardrails break](/blog/where-llm-guardrails-break/).
