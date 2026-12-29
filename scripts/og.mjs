// Redraws the link-preview images (public/og/) from the real pages, so a shared link looks like the site
// it opens: the homepage, /hire/ and one for each page in src/content/services/. Run it by hand after a
// design change or a new service page; it is not part of the build. Name files to redraw only those:
//   node scripts/og.mjs hire-shopify-developer
//   npm run build && npm run preview      (in one terminal)
//   npx -p playwright node scripts/og.mjs (in another; uses the Chromium that Playwright installs)
import { readdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const base = process.env.OG_BASE ?? 'http://localhost:4321';
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const url = (text, side) => `body::after { content: '${text}'; position: fixed; ${side}; bottom: 40px; z-index: 99; font: 26px 'Departure Mono'; color: #f4f4f0; background: #14161c; padding: 6px 14px 9px; }`;
const common = 'body { padding: 0 !important; } .dock, .head-tools, .toasts, .hero-links, .ev, .offer-cta, .offer-side, .lap-bar { display: none !important; } *, *::before, *::after { animation: none !important; transition: none !important; }';
const shots = [
  { path: '/', file: 'public/og/kartik-jain.jpg', css: `${url('jkartik.in', 'left: 56px')} .over { display: none; } .hero { min-height: 630px !important; padding-top: 34px !important; }
      h1 { font-size: 178px !important; margin: 0 !important; } .wrap { padding-inline: 56px !important; }
      .hero-copy { padding: 0 0 116px !important; width: 500px !important; } .hero-line { font-size: 34px !important; }` },
  { path: '/hire/', file: 'public/og/hire.png', css: `${url('jkartik.in/hire', 'right: 56px')} .head { display: none !important; } .offer { padding-top: 44px !important; } h1 { font-size: 88px !important; }
      .offer-row { margin: 18px 0 30px !important; } .offer-sub { font-size: 29px !important; max-width: none !important; } .lap { --w: 900px !important; } .lap-scene { margin-left: 0 !important; }` },
  // a service page: its title, and the first site on it when there is one
  ...readdirSync('src/content/services').filter((f) => /^[^_].*\.md$/.test(f)).map((f) => f.slice(0, -3)).map((name) => ({
    path: `/hire/${name}/`, file: `public/og/hire-${name}.png`, picture: true,
    css: `${url('jkartik.in/hire', 'left: 56px')} .head, .trail, .foot, body:has(.og-pic) .offer-row { display: none !important; } .wrap { padding-inline: 56px !important; }
      .offer { padding-top: 40px !important; } h1 { font-size: 104px !important; margin: 0 !important; max-width: 10.4em !important; }
      main > :not(.offer) { visibility: hidden; } .og-pic { position: fixed !important; right: 0; top: 330px; width: 640px; z-index: 9; }
      .og-pic .plate-print { display: none !important; } .og-pic, .og-pic * { filter: none !important; } .offer-row { margin-top: 34px !important; } .offer-sub { font-size: 34px !important; max-width: 29em !important; }`,
  })),
];
const only = process.argv.slice(2);
for (const { path, file, css, picture } of shots.filter((s) => !only.length || only.some((o) => s.file.includes(`/${o}.`)))) {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
  await context.addInitScript(() => sessionStorage.setItem('seen', '1'));
  const page = await context.newPage();
  await page.goto(base + path);
  await page.addStyleTag({ content: common + css });
  if (picture) await page.evaluate(() => { const pic = document.querySelector('.sh-pic'); if (pic) { pic.classList.add('og-pic'); document.body.append(pic); } });
  await page.waitForTimeout(1800);
  const image = sharp(await page.screenshot());
  await (file.endsWith('.png') ? image.png({ palette: true, quality: 90 }) : image.jpeg({ quality: 88, chromaSubsampling: '4:4:4' })).toFile(file);
  console.log('wrote', file);
}
await browser.close();
