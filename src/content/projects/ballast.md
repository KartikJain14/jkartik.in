---
title: "ballast"
description: "How much cash should a bank keep on hand at 2 a.m. on a Saturday? A hackathon engine that decides every hour, and shows its reasoning."
seoDescription: "A hackathon treasury engine in Python: every hour it decides how much of a digital bank's cash to keep ready and how much to invest, and explains why."
tag: "Fintech"
cover: "/art/ballast.png"
source: "https://github.com/KartikJain14/ballast"
stack: ["Python", "FastAPI", "Streamlit", "pandas", "pytest", "Gemini"]
role: "Solo"
year: 2026
status: "Hackathon build"
order: 15
---

A bank's spare cash can earn interest or be ready to pay someone, and never both at once. The hackathon brief described a digital bank moving about **$20M an hour**. Keep too much ready and you lose the interest. Keep too little and a customer's withdrawal fails at 2 a.m.

ballast decides that balance every hour. When its cushion runs short, it works through a list of fallback sources from cheapest to dearest. I built it alone during the hackathon and pitched it to the judges.

## Friday night is different

In the data, Friday and Saturday nights drained far more cash than any other. One cushion for the whole week would waste money on five nights and fall short on the two that matter. So ballast sizes it separately for each part of the week, using only what had already happened by that hour. Overdraft sits at the very end of the fallback list.

## Was it any good?

I replayed a full year against four other strategies: never investing anything, the best fixed cushion a search could find, a textbook cash-management model, and an "oracle" that already knows the future and so marks the best score possible. Then I ran it through crises, including a bank run like the one that took down SVB.

In calm conditions ballast cost **$20.35M** over the year. The best fixed cushion cost $20.38M, and the oracle $19.75M. It wins, and only just. The README says so.

## Not fooling myself

Simulations like this are easy to get wrong in your own favour. The **52 tests** go after the ways that happens: a decision that peeked at the future, a ledger that doesn't add up at the end of an hour, an oracle that isn't really the best. Every number in the README comes from running the code.

The web app shows each decision with its cost. Gemini can write a summary of the results, and without an API key a plain template does it.
