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
| `source/assets/` | Logo (from `public/brand`), fonts (Geist, Noto Sans Armenian), screenshots |

## Rebuild after editing

```bash
cd riseup-partnership-document/source
python3 build.py && node render.cjs && node check.cjs
```

## Sources of the facts used

- **Contacts:** e-mail, phone, city and website come from `src/config/brand.ts`.
- **Services:** taken from the website texts (`src/locales/*.json`) and the working demo systems in `business-os/`.
- **Screenshots:**
  - `site-*.jpg` were taken from the live https://riseup-group.com on 2026-12-03.
  - The other screenshots come from the RISEUP Hospitality/Hotel OS **demo system**, with sample data. They are labelled in the document as demo systems, not client projects.
- **What was left out:** the case studies on the website are marked as *concept / not a client engagement*, so they are not presented as client work. No client names, results, statistics, testimonials or prices are included.
