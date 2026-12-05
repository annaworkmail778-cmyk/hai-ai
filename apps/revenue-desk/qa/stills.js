// Regenerates the UI reference stills used by the sales kit (presentation mode, DSF 2).
// Usage: BASE=http://localhost:3200 OUT=../../docs/real-estate/sales-launch/video-assets/references/ui-stills node qa/stills.js
const { chromium } = require('playwright');
const OUT = process.env.OUT || '../../docs/real-estate/sales-launch/video-assets/references/ui-stills';
const BASE = process.env.BASE || 'http://localhost:3200';
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.goto(BASE + '/demo', { waitUntil: 'networkidle' }); await p.waitForURL(BASE + '/'); await p.waitForTimeout(1200);
  const shots = [['01-dashboard', '/'], ['02-leads-board', '/leads', async () => { await p.getByText('Կանբան', { exact: true }).click(); }], ['03-client-profile', '/leads/L-1011'], ['04-properties', '/properties'], ['05-property', '/properties/P-101'], ['06-viewings-calendar', '/viewings'], ['07-follow-ups', '/follow-ups'], ['08-analytics-agents', '/analytics?tab=agents'], ['09-analytics-deals', '/analytics?tab=deals']];
  for (const [n, path, act] of shots) {
    await p.goto(BASE + '' + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    if (act) { await act(); await p.waitForTimeout(400); }
    await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/${n}.png` });
  }
  // restore table view
  await p.goto(BASE + '/demo', { waitUntil: 'networkidle' }); await b.close(); })();
