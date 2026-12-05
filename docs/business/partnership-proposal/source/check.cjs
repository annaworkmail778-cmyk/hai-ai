// QA: verifies no content overlaps the footer or leaves the page, for both language files.
const path = require("path"); const { chromium } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1123, height: 794 } });
  for (const f of ["proposal_hy.html", "proposal_en.html"]) {
    await p.goto("file://" + path.join(__dirname, f)); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => [...document.querySelectorAll(".page")].map((pg, i) => {
      const pb = pg.getBoundingClientRect(); const foot = pg.querySelector(".foot"); const ft = foot ? foot.getBoundingClientRect().top : pb.bottom - 40;
      let worst = -1e9, el = "";
      for (const e of pg.querySelectorAll(".pad > *:not(.foot), .pad > * *")) { if (e.closest(".foot")) continue; const bb = e.getBoundingClientRect(); if (bb.height && bb.bottom - ft > worst) { worst = bb.bottom - ft; el = e.className || e.tagName; } }
      return `p${i + 1}: gap to footer ${(-worst).toFixed(1)}px (${el})`; }));
    console.log(f, "\n " + r.join("\n "));
  } await b.close(); })();
