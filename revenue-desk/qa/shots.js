const { chromium, devices } = require('playwright');
const B = process.env.BASE || 'http://localhost:3200';
const OUT = process.env.OUT; const DSF = Number(process.env.DSF || 1);
const shots = [
  // [name, lang, width, path, fullPage, action]
  ['hy-desktop-dashboard', 'hy', 1440, '/', true],
  ['hy-desktop-leads-table', 'hy', 1440, '/leads', false],
  ['hy-desktop-leads-board', 'hy', 1440, '/leads', false, async (p) => { await p.getByRole('radio', { name: 'Կանբան' }).click(); await p.waitForTimeout(400); }],
  ['hy-desktop-lead-profile', 'hy', 1440, '/leads/L-1012', true],
  ['hy-desktop-properties-grid', 'hy', 1440, '/properties', false],
  ['hy-desktop-property-detail', 'hy', 1440, '/properties/P-101', true],
  ['hy-desktop-viewings-calendar', 'hy', 1440, '/viewings', false],
  ['hy-desktop-viewing-form-conflict', 'hy', 1440, '/viewings', false, async (p, db) => {
    const v = db.viewings.find((x) => ['scheduled', 'confirmed'].includes(x.status) && x.start > Date.now());
    await p.getByRole('button', { name: 'Նշանակել դիտում' }).first().click();
    const d = p.getByRole('dialog'); const dt = new Date(v.start); const pad = (n) => String(n).padStart(2, '0');
    await d.getByLabel('Հաճախորդ').selectOption({ index: 2 }); await d.getByLabel('Գույք', { exact: false }).first().selectOption({ index: 1 });
    await d.getByLabel('Գործակալ').selectOption(v.agentId);
    await d.getByLabel('Ամսաթիվ և ժամ').fill(`${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`);
    await p.waitForTimeout(300);
  }],
  ['hy-desktop-follow-ups', 'hy', 1440, '/follow-ups', false],
  ['hy-desktop-analytics-sales', 'hy', 1440, '/analytics', true],
  ['hy-desktop-analytics-response', 'hy', 1440, '/analytics?tab=response', true],
  ['hy-desktop-analytics-deals', 'hy', 1440, '/analytics?tab=deals', true],
  ['hy-desktop-settings', 'hy', 1440, '/settings', true],
  ['ru-desktop-dashboard', 'ru', 1440, '/', false],
  ['en-desktop-dashboard', 'en', 1440, '/', false],
  ['ru-desktop-lead-profile', 'ru', 1280, '/leads/L-1007', false],
  ['hy-tablet-properties', 'hy', 768, '/properties', false],
  ['hy-mobile-dashboard', 'hy', 390, '/', false],
  ['hy-mobile-leads', 'hy', 390, '/leads', false],
  ['hy-mobile-property-detail', 'hy', 390, '/properties/P-109', false],
];
(async () => {
  const b = await chromium.launch();
  const only = process.env.ONLY;
  for (const [name, lang, w, path, full, act] of shots) {
    if (only && !name.includes(only)) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, deviceScaleFactor: DSF });
    await ctx.addInitScript((l) => { localStorage.setItem('riseup-revenue-desk:lang', l); }, lang);
    const p = await ctx.newPage();
    await p.goto(B + path, { waitUntil: 'networkidle' });
    const db = await p.evaluate(() => JSON.parse(localStorage.getItem('riseup-revenue-desk:data')));
    if (act) await act(p, db);
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: !!full });
    await ctx.close();
  }
  await b.close();
})();
