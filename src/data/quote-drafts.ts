// Client reviews. `approved` is the date the client's agreement to publish the text exactly as written was confirmed.
// Don't edit an approved text without asking that client again.
//
// A new review starts here with `approved: ''`. It then shows only while working on the site (npm run dev,
// npm run preview:drafts), marked as a draft, and the published build leaves it out until the client says yes.
// Then set `quote` to exactly what they agreed to, `name` if they want to be named, and `approved` to the date.
// An approved review replaces the older quote for the same site in hire.ts. Every fact here comes from showcase.ts, hire.ts or resume/CAREER.md.
import type { Testimonial } from './hire';

export interface Draft extends Testimonial { site: string; approved: string }
// `mark` is the phrase that is inked over on the page, copied exactly from the quote. It changes how the text looks, not what it says.

export const quoteDrafts: Draft[] = [
  {
    site: 'khoy',
    role: 'Founder, KHOY',
    quote: 'We didn’t want our first collection to sit in the same Shopify template as everyone else’s. Kartik built the theme from scratch, so the store reads like a lookbook and still sells like a shop. It looks like the work of an agency. It was one developer.',
    mark: 'Kartik built the theme from scratch',
    approved: '2026-12-29',
  },
  {
    site: 'schon-zapato',
    role: 'Founder, Schon Zapato',
    quote: 'Most of our customers shop on their phones, so that is where Kartik started. The Shopify store finally feels calm: heels, flats and sandals are easy to find, and checkout stays out of the way. Every change came with a plain explanation, never jargon.',
    mark: 'heels, flats and sandals are easy to find',
    approved: '2026-12-29',
  },
  {
    site: 'elev8',
    role: 'Organiser, ELEV8',
    quote: 'Around 200 players, eight teams, a live auction on the big screen, and a venue with patchy Wi-Fi. Kartik’s web app ran all of it, from player sign-ups to scores on everyone’s phones. We got to run a tournament instead of a spreadsheet.',
    mark: 'Kartik’s web app ran all of it',
    approved: '2026-12-29',
  },
  {
    site: 'marketing-machines',
    role: 'Founder, Marketing Machines',
    quote: 'I help companies explain what they do, so I am a fussy client for a website. Kartik and a teammate gave every service its own clear page and sent every enquiry straight to my inbox. The site does its job while I do mine.',
    mark: 'sent every enquiry straight to my inbox',
    approved: '2026-12-29',
  },
  {
    site: 'eguru',
    role: 'VisionRise Technosoft, makers of eGuru',
    quote: 'We needed one learning platform that could carry two brands. Kartik led the build, from the backend to the mobile app, and shipped Rise Academy and eGuru to Google Play from a single codebase. Then looked after the server they run on.',
    mark: 'Kartik led the build, from the backend to the mobile app',
    approved: '2026-12-29',
  },
  {
    site: 'railway-concession',
    role: 'Railway concession office, MPSTME',
    quote: 'About 4,000 students depend on this system for their railway passes. Since Kartik took it over, they apply and book a collection slot online, and we can search, export and get the day’s report by email. It is the kind of software you only notice when it is missing.',
    mark: 'About 4,000 students depend on this system',
    approved: '2026-12-29',
  },
  {
    site: 'ai4hce',
    role: 'Organising committee, AI4HCE Symposium',
    quote: 'An international symposium means the same questions from many countries: who is speaking, when, and how do I submit a paper? Kartik’s website answered them before anyone had to write to us, and it was ready on time.',
    mark: 'it was ready on time',
    approved: '2026-12-29',
  },
  {
    site: 'social-conclave',
    role: 'Chairperson, Social Conclave 2026',
    quote: 'More than 500 delegates, each scanned in by QR code at every checkpoint. Kartik built the check-in system alone, led the team behind our website, and stayed on call through the event. I would not run a conference without that again.',
    mark: 'Kartik built the check-in system alone',
    approved: '2026-12-29',
  },
  {
    site: 'taqneeq',
    role: 'Organising committee, Taqneeq',
    quote: 'A tech fest gets judged on its own tech. Kartik led the team behind our app, including a photo search that finds you in the event pictures by your face. That is a good thing to be able to show a hall full of engineers.',
    mark: 'a photo search that finds you in the event pictures by your face',
    approved: '2026-12-29',
  },
  {
    site: 'mumbai-mun',
    role: 'Secretariat, Mumbai MUN 2025',
    quote: 'Over 600 delegates used our app, and Kartik wrote the backend behind it: logins, check-ins, even meals, all from one QR code each. We spent the conference thinking about debate, not about servers.',
    mark: 'Kartik wrote the backend behind it',
    approved: '2026-12-29',
  },
];
