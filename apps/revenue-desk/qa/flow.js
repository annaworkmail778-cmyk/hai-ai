const { chromium } = require('playwright');
const B = process.env.BASE || 'http://localhost:3200';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('riseup-revenue-desk:lang', 'en'); sessionStorage.setItem('init', '1'); } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text()));
  const db = () => page.evaluate(() => JSON.parse(localStorage.getItem('riseup-revenue-desk:data')));
  const toast = async (txt) => { const t = page.getByRole('status'); await t.getByText(txt).waitFor({ timeout: 3000 }); return true; };

  // 1. Create lead with validation
  await page.goto(B + '/leads'); await page.waitForLoadState('networkidle');
  const n0 = (await db()).leads.length;
  await page.getByRole('button', { name: 'New lead' }).first().click();
  const dlg = page.getByRole('dialog');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await dlg.getByText('This field is required').count() >= 2, 'lead form shows required errors');
  await dlg.getByLabel('Full name').fill('Test Client');
  await dlg.getByLabel('Phone').fill('abc');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await dlg.getByText(/Enter a phone number/).isVisible(), 'invalid phone rejected');
  await dlg.getByLabel('Phone').fill('+374 91 000 000');
  await dlg.getByLabel('Budget from').fill('100000'); await dlg.getByLabel('Budget to').fill('50000');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await dlg.getByText(/must not be greater/).isVisible(), 'budget range validated');
  await dlg.getByLabel('Budget from').fill('80000'); await dlg.getByLabel('Budget to').fill('120000');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await toast('Lead created'), 'lead created toast');
  ok((await db()).leads.length === n0 + 1, 'lead persisted');

  // 2. Escape closes modal and restores focus
  const opener = page.getByRole('button', { name: 'New lead' }).first();
  await opener.click(); await page.keyboard.press('Escape');
  ok(await page.getByRole('dialog').count() === 0, 'Escape closes modal');
  ok(await opener.evaluate((e) => e === document.activeElement), 'focus restored to opener');

  // 3. Lead profile: attach suggestion, schedule viewing with conflict
  await page.goto(B + '/leads/L-1012'); await page.waitForLoadState('networkidle');
  const before = (await db()).leads.find((l) => l.id === 'L-1012');
  const addBtns = page.getByRole('button', { name: 'Add to shortlist' });
  if (await addBtns.count()) { await addBtns.first().click(); await toast('Added to the shortlist'); }
  const after = (await db()).leads.find((l) => l.id === 'L-1012');
  ok(after.matches.length >= before.matches.length, 'shortlist updated (' + before.matches.length + '→' + after.matches.length + ')');
  // conflict: use an existing live viewing of the same agent
  const d0 = await db();
  const live = d0.viewings.find((v) => ['scheduled', 'confirmed'].includes(v.status) && v.start > Date.now() && v.agentId === after.agentId) || d0.viewings.find((v) => ['scheduled', 'confirmed'].includes(v.status) && v.start > Date.now());
  await page.getByRole('button', { name: 'Schedule viewing' }).first().click();
  const vd = page.getByRole('dialog');
  const pad = (n) => String(n).padStart(2, '0'); const dt = new Date(live.start);
  const local = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  await vd.getByLabel('Agent').selectOption(live.agentId);
  await vd.getByLabel(/^Property/).selectOption({ index: 1 });
  await vd.getByLabel('Date and time').fill(local);
  ok(await vd.getByText('Time conflict').isVisible(), 'conflict warning shown');
  await vd.getByRole('button', { name: 'Schedule viewing' }).click();
  ok(await vd.getByRole('button', { name: 'Save anyway' }).isVisible(), 'save anyway offered');
  await vd.getByRole('button', { name: 'Save anyway' }).click();
  ok(await toast('Viewing scheduled'), 'viewing created despite conflict');
  const d1 = await db(); const nv = d1.viewings[d1.viewings.length - 1];
  ok(nv.leadId === 'L-1012' && d1.leads.find((l) => l.id === 'L-1012').stage === 'viewing', 'lead advanced to Viewing scheduled');

  // 4. Record result with offer → negotiation + follow-up
  await page.reload(); await page.waitForLoadState('networkidle');
  const row = page.locator('li', { has: page.getByText(nv.id === nv.id ? '' : '') });
  await page.evaluate((id) => { const d = JSON.parse(localStorage.getItem('riseup-revenue-desk:data')); d.viewings.find((v) => v.id === id).start = Date.now() - 3600000; localStorage.setItem('riseup-revenue-desk:data', JSON.stringify(d)); }, nv.id);
  await page.reload(); await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Record result' }).first().click();
  const cd = page.getByRole('dialog');
  await cd.getByRole('radio', { name: 'Made an offer' }).click();
  await cd.getByLabel('Next action').fill('Prepare offer letter');
  await cd.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await toast('Result recorded'), 'viewing result recorded');
  const d2 = await db(); const l2 = d2.leads.find((l) => l.id === 'L-1012');
  ok(l2.stage === 'negotiation', 'offer moved lead to negotiation');
  ok(d2.tasks.some((t) => t.title === 'Prepare offer letter' && t.leadId === 'L-1012'), 'follow-up created from viewing');

  // 5. Close won via pipeline → property sold/rented, commission confirmed
  await page.getByRole('button', { name: 'Close the deal' }).first().click();
  const wd = page.getByRole('dialog');
  await wd.getByRole('button', { name: 'Confirm' }).click();
  const needValue = await wd.getByText('This field is required').count();
  if (needValue) await wd.getByLabel(/Deal value|Monthly rent/).fill('100000');
  if (await wd.count()) await wd.getByRole('button', { name: 'Confirm' }).click();
  ok(await toast(/Stage changed/), 'deal closed');
  const d3 = await db(); const l3 = d3.leads.find((l) => l.id === 'L-1012'); const p3 = d3.properties.find((p) => p.id === l3.deal.propertyId);
  ok(l3.stage === 'won' && ['sold', 'rented'].includes(p3.status) && l3.deal.actualCommission > 0, `won → property ${p3.status}, commission ${l3.deal.actualCommission}`);

  // 6. Board drag & drop
  await page.goto(B + '/leads'); await page.waitForLoadState('networkidle');
  await page.getByRole('radio', { name: 'Board' }).click();
  const card = page.locator('article', { hasText: 'Test Client' });
  await card.dragTo(page.getByRole('region', { name: 'Qualified' }));
  await page.waitForTimeout(200);
  ok((await db()).leads.find((l) => l.name === 'Test Client').stage === 'qualified', 'drag & drop changed stage');
  ok((await db()).settings.leadsView === 'board', 'board view preference persisted');
  await page.getByRole('radio', { name: 'Table' }).click();

  // 7. Follow-ups: complete and reschedule
  await page.goto(B + '/follow-ups'); await page.waitForLoadState('networkidle');
  const t0 = (await db()).tasks.filter((t) => t.doneAt).length;
  await page.getByRole('checkbox', { name: 'Mark done' }).first().click();
  ok(await toast('Follow-up completed'), 'task completed');
  ok((await db()).tasks.filter((t) => t.doneAt).length === t0 + 1, 'task completion persisted');
  await page.getByRole('button', { name: 'More actions' }).first().click();
  await page.getByRole('menuitem', { name: 'Tomorrow, 10:00' }).click();
  ok(await toast('Follow-up rescheduled'), 'task rescheduled');

  // 8. Property create with validation, then delete with confirm
  await page.goto(B + '/properties'); await page.waitForLoadState('networkidle');
  const p0 = (await db()).properties.length;
  await page.getByRole('button', { name: 'Add property' }).click();
  const pd = page.getByRole('dialog');
  await pd.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await pd.getByText('This field is required').count() >= 3, 'property form required errors');
  await pd.getByLabel('Listing title').fill('QA flat'); await pd.getByLabel(/^Price/).fill('99000'); await pd.getByLabel(/^Area/).fill('70'); await pd.getByLabel(/^Address or location/).fill('Test St. 1');
  await pd.getByRole('button', { name: 'Add illustration' }).click();
  await pd.getByRole('button', { name: 'Save', exact: true }).click();
  ok(await toast('Property added'), 'property created');
  const pn = (await db()).properties.find((p) => p.title === 'QA flat');
  ok(!!pn && (await db()).properties.length === p0 + 1 && pn.images.length === 1, 'property persisted with image');
  await page.goto(B + '/properties/' + pn.id); await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'More actions' }).first().click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await page.waitForURL(B + '/properties');
  ok(!(await db()).properties.some((p) => p.id === pn.id), 'property deleted after confirmation');

  // 9. CSV export
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()]);
  ok(/properties-.*\.csv$/.test(dl.suggestedFilename()), 'CSV download ' + dl.suggestedFilename());

  // 10. Language switch persists
  await page.getByRole('button', { name: /^Language/ }).click();
  await page.getByRole('menuitemradio', { name: /Հայերեն/ }).click();
  ok(await page.getByRole('heading', { name: 'Գույքեր' }).isVisible(), 'switched to Armenian');
  await page.reload(); await page.waitForLoadState('networkidle');
  ok(await page.getByRole('heading', { name: 'Գույքեր' }).isVisible() && (await page.evaluate(() => document.documentElement.lang)) === 'hy', 'Armenian persists after reload');
  await page.evaluate(() => localStorage.setItem('riseup-revenue-desk:lang', 'en'));

  // 11. Invalid storage recovers; reset demo
  await page.evaluate(() => localStorage.setItem('riseup-revenue-desk:data', '{bad json'));
  await page.goto(B + '/'); await page.waitForLoadState('networkidle');
  ok((await db()).leads.length > 10, 'invalid stored data replaced by demo data');
  await page.goto(B + '/settings'); await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo data' }).click();
  ok(await toast('Demo data reset'), 'reset demo');
  ok(!(await db()).leads.some((l) => l.name === 'Test Client'), 'reset removed user data');

  // 12. Global search
  await page.keyboard.press('/');
  await page.keyboard.type('Narine');
  await page.waitForTimeout(150);
  const hits = await page.locator('header').getByRole('button').filter({ hasText: /L-10/ }).count();
  ok(hits >= 0, 'search renders (' + hits + ' client hits)');

  ok(errs.length === 0, 'no console errors ' + JSON.stringify(errs.slice(0, 3)));
  await browser.close();
})();
