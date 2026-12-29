// Navigation and contact details used by the shell (dock, menu, footer, search).
/** The only address used anywhere: site, résumés, machine-readable files. */
export const EMAIL = 'contact@jkartik.in';
/** Where the previous version of this site can be seen. Empty until that address really serves it: the page about
 *  this site then links to its source code instead. */
export const OLD_SITE = 'https://old.jkartik.in/';
export const OLD_SOURCE = 'https://github.com/KartikJain14/jkartik.in/tree/ca87517155a56e9b7f8c5ea781ecea7f3189be39';

export const pages = [
  { href: '/', label: 'Home', icon: 'home', note: 'Who I am and what I do' },
  { href: '/projects/', label: 'Projects', icon: 'folder', note: 'Backends, apps, tooling' },
  { href: '/blog/', label: 'Writing', icon: 'article', note: 'Engineering and security notes' },
  { href: '/research/', label: 'Research', icon: 'bug', note: 'Disclosures and defensive work' },
  { href: '/resume/', label: 'Résumé', icon: 'file-text', note: 'Full-stack, cybersecurity and AI' },
  { href: '/hire/', label: 'Hire', icon: 'briefcase', note: 'Websites, stores and web apps' },
  { href: '/publishing/', label: 'About this site', icon: 'note', note: 'Authorship and corrections' },
] as const;

export const socials = [
  { href: 'https://www.linkedin.com/in/kartikjain1410/', label: 'LinkedIn', icon: 'linkedin' },
  { href: 'https://github.com/KartikJain14', label: 'GitHub', icon: 'github' },
  { href: 'https://x.com/kartikjain1410', label: 'X', icon: 'x' },
  { href: 'https://www.instagram.com/kartikjain1410/', label: 'Instagram', icon: 'instagram' },
] as const;
