// Résumés listed on /resume/. Plain TS array (like disclosures.ts), not a content collection.
//
// - `file` is the public URL of the PDF. The page checks public/<file> at build time and
//   silently skips any entry whose PDF doesn't exist yet, so a card never links to a 404.
// - The general résumé lives at /Kartik_Resume.pdf. That URL is linked from everywhere and
//   must never change.
// - Role résumés are built from resume/roles/<Name>.tex into public/resume/<Name>.pdf
//   (`npm run resume -- <Name>`). The portfolio comes from resume/portfolio/. How it works: resume/README.md.
// - "Updated" is the day the PDF was made (src/data/resume-files.json, from scripts/resume-previews.mjs).
//
// Every highlight must be backed by resume/CAREER.md and appear on that résumé. Keep them short: they're scan lines.

export type ResumeKind = 'general' | 'role' | 'portfolio';

export interface ResumeEntry {
  slug: string;
  /** Card heading */
  title: string;
  /** Small mono tag above the heading */
  tag: string;
  kind: ResumeKind;
  /** Who should pick this one */
  forWhom: string;
  /** 2–3 scan lines, each backed by CAREER.md */
  highlights: string[];
  /** Public URL of the PDF (path under public/) */
  file: string;
  /** Suggested file name for the Download button */
  downloadName?: string;
  /** "1 page", "Long form", ... */
  length: string;
  featured?: boolean;
}

export const resumes: ResumeEntry[] = [
  {
    slug: 'general',
    title: 'Full-stack résumé',
    tag: 'General · Full-stack, backend, mobile',
    kind: 'general',
    forWhom: 'Start here. For full-stack, backend, mobile and general software internships.',
    highlights: [
      'Software Developer Intern at VisionRise: a learning platform live as two Google Play apps',
      'Encrypted file sharing, with files of up to 200 MiB uploaded in chunks',
      'Open source in Go: a public game server over SSH, and an MCP server for email',
    ],
    file: '/Kartik_Resume.pdf',
    downloadName: 'Kartik_Jain_Resume.pdf',
    length: '1 page',
    featured: true,
  },
  {
    slug: 'security',
    title: 'Cybersecurity',
    tag: 'Security · AppSec, penetration testing',
    kind: 'role',
    forWhom: 'Application security, penetration testing (VAPT) and security-engineering roles.',
    highlights: [
      '2 high-severity findings in a banking client’s portal, by manual code review',
      '$1,500 Meta (WhatsApp) bounty; a Mumbai Police flaw disclosed through CERT-In',
      'Attack-surface monitoring that replaced a ~$20,000-a-year tool, and a custom Semgrep module',
    ],
    file: '/resume/Kartik_Jain_AppSec_Engineer.pdf',
    downloadName: 'Kartik_Jain_Cybersecurity.pdf',
    length: '1 page',
  },
  {
    slug: 'ai',
    title: 'AI Engineering',
    tag: 'AI · LLM applications, agents',
    kind: 'role',
    forWhom: 'LLM application, AI agent and AI tooling roles.',
    highlights: [
      'AI Backend Intern at Techwondoe: automation workflows turned into AI agents for internal use',
      'Quizzes generated from live-class transcripts, held to a schema and reviewed by the instructor',
      'An open-source MCP server, an offline assistant on a local model, and a prompt-injection contest',
    ],
    file: '/resume/Kartik_Jain_AI_Engineer.pdf',
    length: '1 page',
  },
  {
    slug: 'portfolio',
    title: 'Portfolio',
    tag: 'Full work record',
    kind: 'portfolio',
    forWhom:
      'The long version: roles, projects and security research in more depth, for interviews and anyone who wants the detail.',
    highlights: [
      'Experience and selected projects with their stack, ownership and how they work',
      'Security research, leadership, and every skill listed with the evidence behind it',
    ],
    file: '/resume/Kartik_Jain_Portfolio.pdf',
    length: 'Long form',
  },
];
