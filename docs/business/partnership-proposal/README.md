# RISEUP — Agency Partnership Proposal

| File | What |
|---|---|
| `RISEUP_Partnership_Proposal_AM.pdf` | Armenian version, 5 pages, A4 landscape |
| `RISEUP_Partnership_Proposal_EN.pdf` | English version, 5 pages, A4 landscape |
| `previews/` | PNG preview of every page (for messengers and quick review) |
| `source/build.py` | **Editable texts** for both languages + contacts (one place) |
| `source/style.css` | Layout, colours and typography (A4 landscape) |
| `source/proposal_hy.html`, `source/proposal_en.html` | Generated HTML (open in a browser) |
| `source/render.cjs` | HTML → PDF + previews (Playwright / Chromium) |
| `source/check.cjs` | QA: checks that no content overlaps the page footer |
| `source/assets/` | Logo (from `public/brand`) and fonts (Geist, Noto Sans Armenian) |

## Rebuild after editing

```bash
cd docs/business/partnership-proposal/source
python3 build.py && node render.cjs && node check.cjs
```

## Pages (identical in both languages)

1. Cover
2. Who we are & what we offer (6 services)
3. Partnership models (White Label, Referral)
4. Services & partner pricing: approximate ranges in AMD, how pricing works per model, and the indicative-price note
5. How we work, why partner with us, and contacts

## Sources of the facts used

- **Contacts:** e-mail, phone, city and website come from `src/config/brand.ts`.
- **Services:** taken from the website texts (`src/locales/*.json`).
- **Prices:** provided by RISEUP management (2026-12). They are indicative partner ranges, not quotations.
- **What is not included:** portfolio, screenshots, client names, results, statistics and testimonials.
