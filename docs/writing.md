# How this site is written

One voice on every page. If a page and this file disagree, fix one of them.

## The voice

An engineer explaining their own work to someone they respect. First person, short words, specific nouns.

1. **Start with what happened.** The queue, the closed tab, the phone with no signal. Not a definition.
2. **Put the proof next to the claim.** "Used by ~4,000 students", not "widely used".
3. **Say what it doesn't do.** The known weakness is often the line people trust most.
4. **Name your part.** "I took over", "I co-led", "team of three". "I built" never covers somebody else's work.
5. **Stop when it's finished.** No moral at the end unless it says something new.

## Leave out

- "It isn't X, it's Y". "The hard part was never X". Lists of "no A, no B, no C".
- Three of everything. A bold word and a dash at the start of every bullet.
- robust, seamless, leverage, cutting-edge, passionate, journey, elevate, empower, game-changer
- Dashes as a habit. A full stop usually does it.
- Headings as questions, unless a reader really arrives with that question.
- Anything about yourself that didn't happen, however well it would fit.

## Facts

- A number needs a source in `resume/CAREER.md`, and says what it counts.
- "Reported" means reported. It isn't "confirmed" or "paid" unless it was.
- Client and employer names only where they already appear on the site. Clients are quoted by role.
- On the hire page and the pages under it: no amounts of money, mine or another company's (a link to their price list is fine), no guarantees, no false hurry. "Usually reply within 3 hours" is a habit, not a promise.

## Details

| What | Rule |
|---|---|
| Description | Up to 155 characters, different on every page. Say what it is and why to read it. The build check fails if it's cut off |
| Date | The day it was first published. Never changes |
| `updated` | Only when the substance changed. If something was wrong, say so in the article |
| Address | Never rename a published file. If you must, add a redirect in `docker/nginx.conf` |
| Pictures | Alt text says what the picture shows. Made-up data in screenshots, never a real person |
| Files from elsewhere | Keep pictures and videos in `public/`. Of other addresses only YouTube's embeds are allowed; the build stops on anything else and names it |
| New article | Add its title and address to `public/llms-full.txt`. The build check tells you if you forget |
| `short` | One or two words, shown while the page opens: "Storage engine". Needed when the title is longer than two words |
| Prices | None on the pages for clients. The build check looks for them |
| Titles for clients | The words they would type, without the city. Check in a search engine's suggestions first |
