---
title: "Event Registration Websites with QR Check-in"
heading: "Event registration websites with QR check-in"
description: "Event registration websites with online payment, QR tickets and check-in at the door. Used for 500+ delegates, and for a live player auction."
lead: "The site people sign up on, the payment, the ticket and the scan at the door. I’ve built these for conferences, a coding program and a tournament, where it all has to work on one particular day."
short: "Event websites"
note: "Registration, payments and QR check-in"
type: "Event website and registration system development"
need: "A new website"
order: 3
projects: ["conc-qr", "event-registration-platform", "sports-live", "certificate-portal"]
workTitle: "Events it has already been through"
work:
  - site: social-conclave
    text: "I led the team behind the website and built the check-in on my own. One badge was scanned at registration, at lunch, at high tea and at the evening show, for 500+ delegates."
  - site: elev8
    text: "About 200 players and eight teams, with owners bidding in the room and the current player on a projector. Sign-ups came before it, fixtures and live scores after it, all in the same app."
  - site: ai4hce
    text: "An international symposium at NMIMS on AI in healthcare, cybersecurity and education. The site carries the speakers, the schedule, the advisory board and the call for papers."
faq:
  - q: "How early should we start?"
    a: "As soon as the date is fixed. The check-in for Social Conclave took me under two weeks, and that was one piece with a clear scope. A website, payments and check-in together need longer, and so does trying it out with your volunteers."
  - q: "Do volunteers need to install anything?"
    a: "No. They open a web page on their own phone, sign in and scan with its camera. If a badge is torn, they type the number."
  - q: "Can people pay for tickets online?"
    a: "Yes, through a payment company, in an account that belongs to you. The ticket is made when that company confirms the payment to the server, so nobody loses a seat by closing the tab too early."
  - q: "Can we get the list in Excel or Google Sheets?"
    a: "Yes. For ACM MPSTME’s coding program, every registration was also copied to a Google Sheet, because that is where the rest of the committee worked."
  - q: "Will you be around on the day?"
    a: "I can be, and we agree on it in the proposal. For Social Conclave I stayed on call through the event."
  - q: "Can it send certificates afterwards?"
    a: "Yes. At ACM MPSTME I worked on a portal that makes a certificate for every name in a spreadsheet and emails them. The email and the deployment were my part."
  - q: "What does it cost?"
    a: "It depends on which of the pieces you need, how many checkpoints there are and whether you sell tickets. You get one fixed price for the agreed scope, in writing, after a 15-minute call."
    more: { text: "What moves the price", href: "/hire/website-cost/#what-moves-the-price" }
---

## Registration and payment

I co-led the registration system for Programming For Everyone, ACM MPSTME’s coding program. If somebody pays and their phone dies before the next page loads, they still get the ticket. The payment company’s server tells ours that the money has arrived, and the browser has no say in it.

About 500 people registered for the largest edition. The organisers had a dashboard for sales and attendance. [How that system works](/projects/event-registration-platform/) is written up separately.

## QR check-in at the door

- Volunteers scan with the phones they already carry.
- A badge counts once per checkpoint per day, even when two people scan it at the same moment.
- Who may scan what can be changed from an admin page while the event is running.

Check-in does need a connection, because that is how one gate knows what the other has seen. If you doubt the venue’s Wi-Fi, plan on mobile data for the phones at the door.

The details are in [the case study](/projects/conc-qr/).

## Player auction app for cricket and other leagues

ELEV8 was pickleball. A cricket or football league has the same problem: a purse for each team, a squad to fill and a room full of people watching a projector.

The app knows the most a team can bid and still afford the rest of its squad. Two clicks can’t sell the same player twice, and a wrong sale can be undone. The projector asks for the current state every two seconds, so after a dropout it catches up by itself. [More on how the auction was built](/projects/sports-live/).

There are ready-made auction apps too, and for a single evening with ordinary rules one of those will cost you far less than having something built.

## When a ticketing site is enough

One evening, one gate, one kind of ticket: use an existing ticketing service. Have your own built when there are several days or checkpoints, when different volunteers may do different things, or when you run the event every year and want to keep the site and the list of people.

A tool your committee will use all year is closer to [a web app](/hire/web-app-development/).
