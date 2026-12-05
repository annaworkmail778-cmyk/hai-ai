// Renders the two HTML sources to print-ready PDFs (A4 landscape) and PNG previews.
// Usage: python3 build.py && node render.cjs   (requires Playwright + Chromium)
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const OUT = path.resolve(__dirname, "..");
const jobs = [["proposal_hy.html", "RISEUP_Partnership_Proposal_AM.pdf", "AM"], ["proposal_en.html", "RISEUP_Partnership_Proposal_EN.pdf", "EN"]];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 2 });
  fs.mkdirSync(path.join(OUT, "previews"), { recursive: true });
  for (const [src, pdf, tag] of jobs) {
    await page.goto("file://" + path.join(__dirname, src), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: path.join(OUT, pdf), width: "297mm", height: "210mm", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    const pages = await page.$$(".page");
    for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(OUT, "previews", `${tag}_page${i + 1}.png`) });
    console.log("wrote", pdf, `(${pages.length} pages)`);
  }
  await browser.close();
})();
