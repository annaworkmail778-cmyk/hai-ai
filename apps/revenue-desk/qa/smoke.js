const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3200';
const routes = ['/', '/leads', '/leads/L-1007', '/properties', '/properties/P-101', '/viewings', '/follow-ups', '/analytics', '/analytics?tab=response', '/analytics?tab=marketing', '/analytics?tab=agents', '/analytics?tab=deals', '/settings', '/nope'];
const widths = (process.env.W || '1440,1280,1024,768,390').split(',').map(Number);
const langs = (process.env.LANGS || 'hy').split(',');
(async () => {
  const browser = await chromium.launch();
  let problems = 0;
  for (const lang of langs) for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript((l) => { localStorage.setItem('riseup-revenue-desk:lang', l); }, lang);
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
    for (const r of routes) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const html = await page.evaluate(() => document.documentElement.lang);
      // English leftovers check (hy/ru only): find text nodes with long ascii words not in allowlist
      let leftovers = [];
      if (lang !== 'en') leftovers = await page.evaluate(() => {
        const allow = /^(RISEUP|Revenue|Desk|Ararat|Realty|List\.am|Instagram|Facebook|Meta|WhatsApp|Business|Telegram|Lead|Ads|CSV|JPG|PNG|ID|AMD|USD|example\.com|Eng|SVG)$/;
        const out = new Set();
        const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n; while ((n = tw.nextNode())) {
          const p = n.parentElement; if (!p || p.closest('script,style,[lang=en],kbd')) continue;
          const words = n.textContent.match(/[A-Za-z]{3,}/g) || [];
          words.filter((x) => !allow.test(x) && !/@|\./.test(n.textContent.trim().slice(0,0))).forEach((x) => out.add(x));
        }
        return [...out].filter((x) => !/^(com|ararat|realty|aram|lilit|ani|narek|davit|mariam|info|name)$/i.test(x)).slice(0, 15);
      });
      if (ov > 0 || errs.length || leftovers.length) { problems++; console.log(lang, w, r, 'overflow', ov, 'lang', html, 'errs', errs.splice(0), 'eng', leftovers); }
    }
    await ctx.close();
  }
  console.log('done, problem pages:', problems);
  await browser.close();
})();
