// Security research: real findings only. Add new ones here; the homepage shows
// the first five, the /research/ page shows them all with more detail.

export interface Disclosure {
  org: string;
  type: string;      // short label, shown on the research page
  summary: string;   // one-liner, shown on the homepage
  detail: string;    // fuller description, shown on the research page
  group: Group;      // what the filter on the research page sorts it under
  year?: string;     // only where the date is known
}
export const groups = ['Access control', 'Injection and file inclusion', 'Exposed systems and data', 'Defensive work'] as const;
export type Group = (typeof groups)[number];

export const disclosures: Disclosure[] = [
  {
    org: "WhatsApp (Meta)",
    type: "Privilege escalation",
    summary: "$1,500 bug bounty for a privilege-escalation vulnerability.",
    detail:
      "Awarded a $1,500 bug bounty by Meta for a privilege-escalation vulnerability in WhatsApp, reported through its official disclosure program.",
    group: "Access control",
  },
  {
    org: "Microsoft",
    type: "Access control · via MSRC",
    summary: "Access-control & data-exposure issues, reported to MSRC.",
    detail:
      "Reported several access-control and information-disclosure issues in Microsoft Intune and the Exchange admin center to MSRC. In one, data about an organisation’s members was served before the authorization checks, a time-of-check/time-of-use gap across Intune, Entra and Azure. In another, standard users could get around ‘restricted’ policies through the Exchange admin portal, change directory name fields and join closed groups.",
    group: "Access control",
  },
  {
    org: "Mumbai Police",
    type: "Stored XSS · via CERT-In",
    summary: "Stored XSS on the official website, disclosed via CERT-In.",
    detail:
      "Found a stored cross-site scripting vulnerability on the official Mumbai Police website and disclosed it responsibly in coordination with CERT-In.",
    group: "Injection and file inclusion",
  },
  {
    org: "The Souled Store",
    type: "Infrastructure exposure",
    summary: "Exposed staging infrastructure that could have led to a full compromise.",
    detail:
      "Found staging infrastructure exposed to the internet, which could have led to a full compromise, and reported it.",
    group: "Exposed systems and data",
  },
  {
    org: "Belgian Waffle Co.",
    type: "Credential leak",
    summary: "Leaked source code and credentials that could have led to a CRM takeover.",
    detail:
      "Found leaked source code and credentials that could have been used to take over the company’s CRM, and reported it.",
    group: "Exposed systems and data",
  },
  {
    org: "Banking client",
    type: "LFI · High severity · via R.U.D.R.A",
    summary: "Local file inclusion in a banking web portal.",
    detail:
      "Found a high-severity local file inclusion vulnerability in a banking client's web portal through manual code review during a R.U.D.R.A engagement, then automated detection with Nuclei.",
    group: "Injection and file inclusion",
    year: "2025",
  },
  {
    org: "Banking client",
    type: "Broken access control · High severity",
    summary: "Broken access control in a banking web portal.",
    detail:
      "Identified a high-severity broken-access-control vulnerability in the same banking portal, exposing restricted functionality to unauthorized users.",
    group: "Access control",
    year: "2025",
  },
];

export const defensive: { title: string; detail: string; year?: string }[] = [
  {
    title: "Infrastructure hardening",
    detail: "Hardened the server infrastructure of a web platform with 16,000+ users, as freelance work.",
    year: "2025",
  },
  {
    title: "Ransomware response",
    detail:
      "Led the incident response when that platform was hit by ransomware: contained it and restored service through rapid backup and recovery.",
    year: "2025",
  },
];
