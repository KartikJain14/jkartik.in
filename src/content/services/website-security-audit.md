---
title: "Website Security Audit and VAPT Testing"
heading: "Website security audit and VAPT"
description: "Website security audit and VAPT testing by hand, from a researcher paid $1,500 by Meta. What gets tested, what you receive, and what it can’t certify."
lead: "I test websites, web apps and APIs by hand, the way someone trying to get in would. Then I tell you in plain words what I could reach and how to close it. Meta paid $1,500 for something I found in WhatsApp."
short: "Security audits"
note: "Testing a site or app you already run"
type: "Website security audit and penetration testing (VAPT)"
need: "Security check"
order: 5
findings: true
workTitle: "Found and reported so far"
faq:
  - q: "What is the difference between a security audit and VAPT?"
    a: "VAPT stands for vulnerability assessment and penetration testing: listing the weaknesses, then trying to use them. People say “security audit” for the same thing, and also for a formal check against a standard. What I do is the first kind."
  - q: "Isn’t a free online security checker enough?"
    a: "It’s a good first look, and you should run one. It checks what can be seen from outside: the certificate, a few settings, software with known holes. It can’t log in as two customers and notice that one can open the other’s invoice."
  - q: "How much does a website security audit cost?"
    a: "It depends on how much there is to test. A few pages with a contact form is a small job, and an app with several kinds of user and payments is a bigger one. You get one fixed price for the agreed scope, in writing, before anything starts."
  - q: "How long does it take?"
    a: "That follows from the scope, so it is written down with the price. As a guide from a larger testing firm, Payatu says one application usually needs one to three weeks of testing."
    more: { text: "Their explanation", href: "https://payatu.ai/blog/what-drives-the-price-and-duration-of-a-vapt-in-india/" }
  - q: "Could testing take my site down?"
    a: "It shouldn’t, and we agree beforehand on what is off limits. A copy of the site is the safest place to test. If there is only the live one, take a backup first and I’ll work at a quiet hour."
  - q: "What do you need from us?"
    a: "Written permission from whoever owns the site, a test login for each kind of user, and one person I can reach while I’m testing. The source code helps but isn’t required."
  - q: "Can you fix what you find?"
    a: "Yes, or your own developer can work from the report. If the site is beyond fixing I’ll tell you that too."
  - q: "Who gets to see the results?"
    a: "Only you. I don’t publish a client’s problems, and I don’t name a client without asking."
---

## What a website security audit checks

- Can one customer open another’s order or invoice by changing a number in the address?
- Can someone with an ordinary login reach the admin pages, or the data behind them?
- Does something typed into a form come back as code, on the page or in the database?
- Can a price, a coupon or a “payment successful” message be faked?
- What can be done with an old session, or with a password-reset link used twice?
- Is there a forgotten test site, backup or password lying in the open?

Tools are part of it. I use Burp Suite and Nuclei, and I read the code if you can share it. But a scanner has no idea that order 1043 belongs to somebody else. Finding that takes a person with two accounts and some patience.

## How it goes

1. **Permission.** The owner of the site agrees in writing to what I may test, when, and what is off limits. I don’t test anything without that.
2. **Testing**, on a copy of the site if there is one.
3. **The report.** For each problem: how to repeat it, what it exposes, how serious it is and what to change. If something is urgent, I tell you before the report is written.
4. **Fixing**, by your developer or by me.

## If you need a CERT-In certificate

Some tenders, regulators and government websites ask for an audit by an organisation empanelled by [CERT-In](https://www.cert-in.org.in/), the national agency for this. I’m not on that list, and I can’t give you that certificate. If one has been asked for, hire a firm that is.

My test is for finding the holes and closing them. Done first, it leaves the official audit less to find.

## If your website has already been hacked

Write to me and put that in the subject line. Meanwhile:

- Take the site offline, but don’t wipe the server. Its logs may show how they got in.
- From a device you trust, change the passwords for hosting, the domain, email and the site’s admin.
- Find your latest backup and note its date. Don’t restore it yet, because the way in may still be open.
- Check whether you have to report it. CERT-In’s directions of April 2022 give companies [six hours from noticing](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) for many kinds of incident.

In 2025 I led the recovery of a platform with 16,000+ users after ransomware. It came back from its backups. If you do one thing after reading this page, make sure yours exist and that you can restore from them.

More about what I’ve reported, and to whom, is on the [research page](/research/).
