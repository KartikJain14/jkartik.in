// Notes a payment in my own Umami, for its Revenue page. Nothing about it is kept in this project.
//   npm run paid -- <amount> <currency> [where they came from] [--dry]      e.g. npm run paid -- 100 INR cold-email
// "Where they came from" is a utm_source from docs/analytics.md. With --dry it only shows what it would send.
import { readFileSync } from 'node:fs';

const [amount, currency, source] = process.argv.slice(2).filter((a) => a !== '--dry');
const dry = process.argv.includes('--dry');
const revenue = Number(amount);
if (!(revenue > 0) || !/^[A-Z]{3}$/.test(currency ?? '') || (source && !/^[a-z0-9-]+$/.test(source))) {
  console.error('npm run paid -- <amount> <currency, like INR> [source, like cold-email] [--dry]');
  process.exit(1);
}
const setting = (name) => process.env[name] || readFileSync(new URL('../.github/workflows/publish.yml', import.meta.url), 'utf8').match(new RegExp(`^  ${name}: (\\S+)`, 'm'))[1];
const to = new URL('api/send', setting('PUBLIC_UMAMI_SRC')).href;
const body = { type: 'event', payload: { website: setting('PUBLIC_UMAMI_WEBSITE_ID'), hostname: 'jkartik.in', url: `/hire/${source ? `?utm_source=${source}` : ''}`, title: 'Payment', language: 'en', name: 'project-paid', data: { revenue, currency } } };
if (dry) { console.log(to, JSON.stringify(body, null, 2)); process.exit(); }
// Umami answers "beep boop" and forgets a request whose browser name looks like a program
const answer = await fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0' }, body: JSON.stringify(body) });
const said = await answer.text();
if (!answer.ok || !said.includes('cache')) { console.error(`Not saved: ${answer.status} ${said.slice(0, 200)}`); process.exit(1); }
console.log(`Saved: ${revenue} ${currency}${source ? `, from ${source}` : ''}.`);
