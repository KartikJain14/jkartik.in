---
title: "sports-live"
description: "The system that ran the ELEV8 pickleball tournament: sign-ups, a live player auction on a projector, fixtures, scores and standings."
tag: "Backend"
stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Vitest"]
role: "Solo, freelance"
year: 2026
status: "Used at a live tournament"
order: 11
---

At **ELEV8**, about **200 players** were auctioned into **8 teams**, with owners bidding in the room and the current player on a projector. The same system had taken the registrations beforehand and went on to run the fixtures, scores and standings.

I built it for a freelance client between August and October 2026, as one Next.js app. The code belongs to that work, so it's private.

## An auction that can't be overspent

Each team starts with a purse and has a squad to fill. An owner who gets carried away over one star could be left unable to afford the rest, so for every player the server works out the most each team can bid and still complete its squad. A bid above that is refused as it's entered. Money left over carries into the next round.

The projector has its own screen: the player, the sale, every team's remaining purse. If the connection drops it reconnects without anyone having to walk over to the laptop.

## When the Wi-Fi goes

Venue Wi-Fi is never as good as promised. The projector doesn't hold a connection open. It asks for the current state every two seconds, so after a dropout it catches up by itself.

Each sale runs as one database function that locks the team and the player while it checks the purse. Two clicks can't sell the same player twice. A wrong sale can be undone, one at a time or a whole round at once.

## Two hundred people's details

Players registered with a photo, a phone number and a date of birth, and an admin checked each one before they entered the auction. The public pages read from views that leave the private fields out, and the underlying tables refuse anonymous visitors. Sales, undos and score changes are all logged.

## What got tested hardest

Purse limits, legal bids, fixtures and scoring are written as plain functions with their own tests, separate from the screens. Those are the parts where a mistake would have been argued about in front of the whole room.

If you're running an event like this, [here's what I can build for it](/hire/event-websites/).
