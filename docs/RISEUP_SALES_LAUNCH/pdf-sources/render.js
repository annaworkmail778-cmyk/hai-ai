// Renders the deck and the one-pager to PDF (and PNG previews), plus PNG logos. Needs Playwright with Chromium.
// Usage: node render.js   (run from this folder)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const here = __dirname;
const root = path.join(here, '..');
const url = (f) => 'file://' + path.join(here, f);

(async () => {
  fs.mkdirSync(path.join(here, 'previews'), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Deck: 7 slides of 1920×1080
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(url('deck.html'), { waitUntil: 'load' });
  await page.pdf({ path: path.join(root, '03_AGENCY_OWNER_PITCH_DECK.pdf'), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  const slides = await page.$$('section.slide');
  for (let i = 0; i < slides.length; i++) {
    await slides[i].screenshot({ path: path.join(here, 'previews', `deck-${String(i + 1).padStart(2, '0')}.png`) });
  }

  // One-pager: A4
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.goto(url('one-pager.html'), { waitUntil: 'load' });
  await page.pdf({ path: path.join(root, '04_ONE_PAGE_SALES_PROPOSAL.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.screenshot({ path: path.join(here, 'previews', 'one-pager.png'), fullPage: true });

  // Logos as PNG (transparent background)
  for (const name of ['riseup-mark', 'riseup-mark-transparent', 'riseup-lockup-dark']) {
    const svg = path.join(root, 'video-assets', 'logos', name + '.svg');
    const p = await browser.newPage();
    await p.goto('file://' + svg);
    const el = await p.$('svg');
    await el.screenshot({ path: svg.replace(/\.svg$/, '.png'), omitBackground: true });
    await p.close();
  }

  await browser.close();
})();
