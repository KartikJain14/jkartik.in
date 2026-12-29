// Copy + settings for /hire/, the page for clients.
// The sites themselves come from src/data/showcase.ts (verified entries + screenshots).
//
// Facts here come from resume/CAREER.md. Never add invented clients, testimonials, ratings, prices or visitor
// numbers. No prices, contact by email only, testimonials only when real and approved by the client.

export const CONTACT_EMAIL = 'contact@jkartik.in';

/** Shown near the buttons and in the questions. */
export const replyTime = 'I usually reply within 3 hours';

/**
 * Client quotes, each approved by the client for the site.
 * The section renders only when this is non-empty. Never fabricate or edit a quote without the client's OK. `name` is optional,
 * so an anonymous attribution such as { role: 'Founder, KHOY', site: 'khoy' } reads cleanly.
 * New reviews start in quote-drafts.ts and stay out of the published build until the client approves them.
 * Visual only: no Review / AggregateRating structured data.
 */
export interface Testimonial {
  quote: string;
  /** optional person's name */
  name?: string;
  /** role and company, e.g. "Founder, KHOY" */
  role: string;
  /** optional showcase slug the quote is about (links to the site in the gallery) */
  site?: string;
  /** a phrase in `quote`, inked over on the page */
  mark?: string;
}
export const testimonials: Testimonial[] = [
  {
    quote: "We wanted our first collection to feel like a lookbook, not a template store. Kartik built a custom Shopify theme around it and handled the details we hadn't thought of. The launch went smoothly.",
    role: 'Founder, KHOY',
    site: 'khoy',
  },
  {
    quote: 'Kartik redesigned our store so browsing and checkout feel effortless on a phone, which is where most of our customers shop. Quick to respond and clear about every change.',
    role: 'Founder, Schon Zapato',
    site: 'schon-zapato',
  },
  {
    quote: "Around 200 players, a live auction on the big screen, and scores updating on everyone's phones, all on one platform Kartik built for us. It held up on the day, even on patchy venue Wi-Fi.",
    role: 'Organiser, ELEV8',
    site: 'elev8',
  },
  {
    quote: 'Clean site, service pages that explain what I do, and enquiries landing straight in my inbox. Exactly what we discussed.',
    role: 'Founder, Marketing Machines',
    site: 'marketing-machines',
  },
  {
    quote: 'Kartik delivered the symposium website on time, with speakers, schedule and paper-submission details that were easy for international participants to find.',
    role: 'Organising committee, AI4HCE Symposium',
    site: 'ai4hce',
  },
  {
    quote: "Kartik's team ran our website and the QR check-ins for 500+ delegates across every checkpoint, and stayed on call through the event.",
    role: 'Chairperson, Social Conclave 2026',
    site: 'social-conclave',
  },
];

/** The clients heard on /hire/, by the site their review is about. The rest are on the service page that shows their site. */
export const hireQuotes = ['khoy', 'marketing-machines', 'elev8', 'railway-concession'];

/** Confirmed by Kartik ("yes, that is how I work"). Shown under the title of every hire page. */
export const ownership = 'You own your domain, code and accounts';

/** Proof strip. `count` animates; the site count is computed from the showcase on the page. */
export interface Proof {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  href?: string;
}
export const proof: Proof[] = [
  { value: 4000, prefix: '~', label: 'students use the college system I maintain', href: '/projects/railway-concession/' },
  { value: 16000, suffix: '+', label: 'users back online after I led a ransomware recovery' },
  { value: 1500, prefix: '$', label: 'bug bounty from Meta for a WhatsApp security flaw', href: '/research/' },
];

/** The cards on /hire/. Each one leads to a page about it, from src/content/services/. */
export interface Service {
  slug: string;
  name: string;
  what: string;
  /** schema.org serviceType */
  type: string;
  /** a file name in src/content/services/ */
  page: string;
}
export const services: Service[] = [
  {
    slug: 'websites',
    name: 'Websites, and what decides the price',
    what: 'A few pages that say what you do, look right on a phone and make it easy to call or write to you.',
    type: 'Website design and development',
    page: 'website-cost',
  },
  {
    slug: 'online-stores',
    name: 'Shopify stores',
    what: 'A theme written around your products, or a better version of the store you already have.',
    type: 'E-commerce development',
    page: 'shopify-developer',
  },
  {
    slug: 'web-apps',
    name: 'Custom software',
    what: 'The tool your staff or customers log in to, for bookings, approvals, dashboards and reports.',
    type: 'Web application development',
    page: 'web-app-development',
  },
  {
    slug: 'event-websites',
    name: 'Event websites',
    what: 'Sign-ups, payments, QR tickets and the scan at the door.',
    type: 'Event website and registration system development',
    page: 'event-websites',
  },
  {
    slug: 'mobile-apps',
    name: 'Mobile apps',
    what: 'Android and iPhone from one codebase, with the server behind it.',
    type: 'Mobile app development',
    page: 'mobile-app-development',
  },
  {
    slug: 'security',
    name: 'Security audits',
    what: 'I try to get into the site or app you already run, then show you how to close it.',
    type: 'Website security testing',
    page: 'website-security-audit',
  },
];

/** What happens after someone writes. Shown next to the project form, on /hire/ and on every service page. */
export const process = [
  { name: 'I reply', text: 'usually within 3 hours.' },
  { name: 'A 15-minute call', text: 'about the business and what it needs. If you aren’t sure what that is, this is where we work it out.' },
  { name: 'A written proposal', text: 'with the scope, the timeline and one fixed price. Nothing starts until you agree to it.' },
  { name: 'Design and build', text: 'on a private preview link, so your feedback goes in as it takes shape.' },
  { name: 'Launch, and after', text: 'in your name. I can stay on for fixes, updates and backups.' },
];

/** Why work with Kartik. `{soloNames}` is filled in from the showcase (role: 'Solo'). The numbers above it are the proof. */
export const why = [
  {
    claim: 'One person, start to finish',
    text: 'The person you brief designs it, builds it and puts it online, so you never have to explain it twice. {soloNames} were all done that way.',
    icon: 'user',
  },
  {
    claim: 'You own everything',
    text: 'The domain, hosting and accounts are in your business’s name, and the code is yours. If you want someone else to look after it one day, they can.',
    icon: 'key',
  },
  {
    claim: 'Security is built in',
    text: 'Small sites usually get hacked through old software, weak logins or missing backups. I deal with those while I’m building.',
    icon: 'shield',
  },
  {
    claim: 'One price, in writing',
    text: 'You get the scope, the timeline and a fixed price before anything starts, and one person to write to when something needs changing.',
    icon: 'message',
  },
];

/** FAQ: no new promises, no numbers that aren't in CAREER.md. Also emitted as FAQPage JSON-LD. */
export const faq: { q: string; a: string; more?: { text: string; href: string } }[] = [
  {
    q: 'How much does a website cost?',
    a: 'It depends on what the site has to do: a few pages, an online store and a custom portal are very different jobs. After a 15-minute call you get one fixed price for the agreed scope, in writing, before any work starts.',
    more: { text: 'What decides the price', href: '/hire/website-cost/' },
  },
  {
    q: 'How long does it take?',
    a: 'The timeline is part of the written proposal, so you know it before we start. A simple business site is quicker than an online store or a custom app, and what speeds things up most is having your text, photos and logo ready.',
  },
  {
    q: 'Can you handle the domain, hosting and business email too?',
    a: 'Yes. I buy or connect the domain, set up hosting with SSL, and create business email on your domain with SPF, DKIM and DMARC, the records mail providers check before they trust a new domain. I already run the mail server that 7+ college committees use.',
  },
  {
    q: 'I already have a website. Can you fix or redesign it?',
    a: 'Yes. I can make changes, redesign it, speed it up, move it to better hosting, or check it for security problems. It starts with a look at what you have, so the advice fits your site.',
  },
  {
    q: 'Will my site show up on Google?',
    a: 'I set up what Google needs to find and understand it: clear titles, a sitemap, structured data and pages that load fast. Where you rank then depends on your content and your competition, and nobody can honestly promise you a position.',
  },
];

/** Brief builder options. The budget is free text the client types, with INR as the default currency. */
export const briefNeeds = [
  'A new website',
  'An online store',
  'A web app or portal',
  'A mobile app',
  'Redesign or fix my site',
  'Domain, hosting & email',
  'SEO & speed',
  'Security check',
  'Care after launch',
  'Not sure yet',
];
export const briefCurrencies = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'AUD', 'CAD', 'SGD'];
export const briefTimelines = ['As soon as possible', 'Within a month', '1–3 months', 'Just exploring'];

/** Showcase filter groups (labels in client language). */
export const filterGroups: { key: string; label: string; cats: string[] }[] = [
  { key: 'business', label: 'Business & e-commerce', cats: ['business', 'ecommerce'] },
  { key: 'events', label: 'Events & communities', cats: ['events'] },
  { key: 'platform', label: 'Platforms', cats: ['platform'] },
  { key: 'education', label: 'Education', cats: ['education'] },
];

export const roleLabel: Record<string, string> = {
  Solo: 'Built solo',
  Lead: 'Lead developer',
  'Led team': 'Led the team',
};
