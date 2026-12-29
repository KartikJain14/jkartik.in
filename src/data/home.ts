// Homepage copy. Text fields marked `html` may contain links and <strong>.
export const kicker = 'Mumbai · Freelance & internships';

/** The two halves of the job, each with its evidence. Shown by the build / break switch in the hero. */
export const evidence = {
  build: [
    { name: 'Rise Academy & eGuru', note: 'one platform, two Google Play apps', href: '/projects/white-label-lms/' },
    { name: 'Railway Concession', note: 'used by ~4,000 students', href: '/projects/railway-concession/' },
    { name: 'GhostShare', note: 'files encrypted before upload', href: '/projects/ghostshare/' },
  ],
  break: [
    { name: 'WhatsApp (Meta)', note: '$1,500 bug bounty', href: '/research/' },
    { name: 'Microsoft', note: 'access control, reported to MSRC', href: '/research/' },
    { name: 'Mumbai Police', note: 'stored XSS, via CERT-In', href: '/research/' },
  ],
} as const;

export const intro =
  'I’m Kartik Jain, a security engineer and backend developer in Mumbai. I build backends: auth, payments, media, and the servers underneath. I also find the holes in other people’s, which teaches me what to worry about in my own.';

export const profile: { term: string; html: string }[] = [
  { term: 'Now', html: 'Chairperson of ACM MPSTME, B.Tech IT at NMIMS MPSTME (2024–2028), and maintainer of the college’s <a href="/projects/railway-concession/" data-peek="/hire/shots/railway-concession-desktop.webp">Railway Concession</a> system for ~4,000 students.' },
  { term: 'Most recently', html: 'AI Backend Intern at Techwondoe (Nov–Dec 2026): internal automation, custom AI agent skills, and the research behind the company’s choice of platform.' },
  { term: 'Before that', html: 'Software Developer Intern at VisionRise Technosoft (May–Oct 2026). Built a <a href="/projects/white-label-lms/" data-peek="/hire/shots/eguru-desktop.webp">white-label learning platform</a> that ships as two Google Play apps, Rise Academy and eGuru, and ran its production server.' },
  { term: 'Earlier', html: 'Security Engineer Intern at R.U.D.R.A Cybersecurity (May–Jul 2025): VAPT, SAST and attack-surface automation.' },
  { term: 'Security research', html: 'Awarded a $1,500 bug bounty by Meta (WhatsApp); reported vulnerabilities to Microsoft (MSRC) and the Mumbai Police (via CERT-In). <a href="/research/">All findings</a>' },
  { term: 'Available for', html: '<strong>Internships</strong> in backend or security engineering (<a href="/resume/">résumé</a>), and <strong>freelance projects</strong>: business websites, <a href="/hire/shopify-developer/">online stores</a>, <a href="/hire/web-app-development/">web apps</a>, backends and <a href="/hire/website-security-audit/">security testing</a>. <a href="/hire/">See client work and how it runs</a>, or write to <a href="mailto:contact@jkartik.in">contact@jkartik.in</a>.' },
];

/** Photos of me for the collage view of the profile. To add one: put the picture in public/me/ and a line here.
 *  x and y are where its corner sits, and w how wide it is, in % of the table; r tilts it, in degrees. */
export const collage = [
  { src: '/blog/mal4-cover.jpg', caption: 'First prize at MAL 4, Paytm Mumbai. I’m on the right', href: '/blog/mal4-hackathon-where-code-was-optional/', x: 1, y: 3, w: 39, r: -3 },
  { src: '/me/stage.webp', caption: 'Speaking on stage at college', href: '', x: 43, y: 13, w: 25, r: 2 },
  { src: '/kartik-outdoors.jpg', caption: 'Me, on a sunny day', href: '', x: 75, y: 0, w: 23, r: 3 },
  { src: '/projects/flap-welcome.png', caption: 'flap, an arcade game over SSH', href: '/projects/flap/', x: 9, y: 54, w: 29, r: 2.5 },
  { src: '/_d/portrait-break.webp', caption: 'Me, less formal', href: '', x: 72, y: 50, w: 21, r: -3 },
];

export const defensive =
  'On the defensive side: hardened the infrastructure of a web platform with <strong>16,000+ users</strong>, and led the incident response when it was hit by ransomware, restoring service through rapid backup and recovery.';

/** Real screenshots or photos for project cards, where one exists. Everything else uses its cover plate. */
export const projectPhotos: Record<string, string> = {
  ghostshare: '/hire/shots/ghostshare-desktop.webp',
  'white-label-lms': '/hire/shots/eguru-desktop.webp',
  'railway-concession': '/hire/shots/railway-concession-desktop.webp',
  'mal-hackathon': '/blog/mal4-cover.jpg',
  flap: '/projects/flap-nightfall.png',
  'sports-live': '/hire/shots/elev8-desktop.webp',
  'taqneeq-backend': '/projects/taqneeq-site.jpg',
  'acm-infrastructure': '/hire/shots/acm-mpstme-desktop.webp',
};

/** Phone screenshots. The narrow tiles (2nd, 3rd and 6th project) are shaped for these, the wide ones for 16:10 pictures. */
export const projectPhones: Record<string, string[]> = {
  'white-label-lms': ['/hire/shots/eguru-mobile.webp'],
  'railway-concession': ['/hire/shots/railway-concession-mobile.webp'],
  'delego-mun': ['/projects/delego-home.webp', '/projects/delego-schedule.webp'],
};

export interface Role { org: string; url?: string; role: string; dates: string; gist: string; points: string[] }
export const experience: Role[] = [
  {
    org: 'Techwondoe', role: 'AI Backend Intern', dates: 'Nov 2026 – Dec 2026',
    gist: 'Internal automation, AI agents and the research behind a platform decision.',
    points: [
      'Built internal automation and custom <strong>AI agent skills</strong> that solved an operations problem the company had lived with for a long time.',
      'Automated workflows with <strong>GitHub CLI</strong>, then turned them into AI agents for the company’s own use.',
      'Researched and compared <strong>self-hosted platforms</strong> against the company’s infrastructure and needs. The evidence shaped which platform it adopted, and I wrote the documentation and made the video tutorials for getting started.',
    ],
  },
  {
    org: 'VisionRise Technosoft', role: 'Software Developer Intern', dates: 'May 2026 – Oct 2026',
    gist: 'A learning platform, its two Google Play apps and the server behind them.',
    points: [
      'Built a <a href="/projects/white-label-lms/" data-peek="/hire/shots/eguru-desktop.webp">white-label learning platform</a> end to end: a TypeScript/Express API with <strong>more than 260 endpoints</strong> across 20 modules on PostgreSQL, and one React Native/Expo app shipped to Google Play as <strong>Rise Academy</strong> and <strong>eGuru</strong>.',
      'Protected paid video with <strong>AES-128-encrypted HLS</strong>, per-session playback tokens checked on every segment, and short-lived signed Cloud Storage URLs.',
      'Ran the production server: Ubuntu 24.04 LTS, <strong>Coolify</strong> CI/CD, PostgreSQL and automated backups to Google Cloud Storage.',
      'Administered the company’s GitHub organization (15 repositories) and its Google Workspace directory of <strong>35+ accounts</strong>.',
    ],
  },
  {
    org: 'R.U.D.R.A Cybersecurity', role: 'Security Engineer Intern', dates: 'May 2025 – Jul 2025',
    gist: 'Attack-surface automation, a Semgrep module and a banking portal review.',
    points: [
      'Automated external attack-surface monitoring with <strong>BBOT</strong>, replacing an external tool that cost the company ~$20,000 a year.',
      'Built a custom <strong>Semgrep</strong> (SAST) module on my own, with findings visualized as a Neo4j graph.',
      'Found two high-severity vulnerabilities (<strong>LFI, broken access control</strong>) in a banking client’s portal through manual code review, then automated their detection with custom Nuclei templates.',
      'Deployed and operated the <strong>Sliver C2</strong> framework for purple-team exercises.',
    ],
  },
  {
    org: 'Freelance', role: 'Backend & Security Engineer', dates: 'May 2025 – Nov 2026',
    gist: 'A ransomware recovery, a live tournament platform and a factory dashboard.',
    points: [
      'May–Jun 2025: hardened the infrastructure of a web platform with <strong>16,000+ users</strong>, and led the incident response when it was hit by ransomware, restoring service through rapid backup and recovery.',
      'Aug–Oct 2026: built <a href="/projects/sports-live/" data-peek="/hire/shots/elev8-desktop.webp">sports-live</a>, the live auction and scoring platform for <strong>ELEV8</strong>, a pickleball tournament where about 200 players were auctioned into 8 teams.',
      'Nov 2026: built a production dashboard for <strong>Graphite Foils India</strong> that puts the monthly Excel plan on the factory’s televisions.',
    ],
  },
  {
    org: 'ACM MPSTME', url: 'https://mpstmeacm.com', role: 'Chairperson', dates: 'since Jun 2026',
    gist: 'A ~250-member chapter, and the infrastructure it runs on.',
    points: [
      'Chair a chapter of <strong>~250 members</strong>, 50 of them core. Grew Programming For Everyone to a record <strong>~500 learners</strong>, run for the first time as a 5-day program open to other colleges.',
      'As Webmaster (2025–26), built the chapter’s <a href="/projects/acm-infrastructure/">self-hosted infrastructure</a>: Coolify, a Mailcow server now shared by <strong>7–9 college committees</strong>, and an @mpstmeacm.com inbox for every member. Started <a href="/projects/ftl/">Fool The LLM</a>, a prompt-injection contest.',
      'Head of Technical Department in 2025–26 at <a href="https://taqneeqfest.com">Taqneeq</a>, the <a href="https://munsocietympstme.com">MUN Society</a>, Social Conclave and Sattva. Worked on the <a href="/projects/delego-mun/">Delego backend</a> for Mumbai MUN’s 2024–25 editions (<strong>600+ delegates</strong>), and built <a href="/projects/discord-bots/">Discord onboarding</a> that registered <strong>1,100+ hackathon participants</strong>.',
    ],
  },
];

export const also: { place: string; html: string }[] = [
  { place: 'First prize', html: '<a href="/blog/mal4-hackathon-where-code-was-optional/" data-peek="/blog/mal4-cover.jpg">MAL 4</a>, an architecture-judged hackathon at Paytm Mumbai (team of 3)' },
  { place: '1st', html: 'on the global leaderboard of chat.win’s AI Jailbreakathon (LLM attack &amp; defense)' },
  { place: '1st', html: 'at Taqneeq CodeForge 2026 (team win)' },
  { place: 'Rank 1', html: 'in Smart India Hackathon’s internal round' },
  { place: 'Finalist', html: 'top 15 of 230 teams, at the GDG AI Hackathon' },
  { place: 'In public', html: 'source code for many of these projects, <a href="https://github.com/KartikJain14">on GitHub</a>' },
];
