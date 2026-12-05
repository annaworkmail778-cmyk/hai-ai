# 25. Armenian Localization — RISEUP Revenue Desk v0.2

> This describes the localization that is implemented in `apps/revenue-desk/`. Armenian (hy) is the **default** language;
> Russian (ru) and English (en) are full alternatives.

## 1. Rules

| Rule | Implementation |
|---|---|
| Armenian by default | `<html lang="hy">` in `app/layout.tsx`; `DeskProvider` falls back to `"hy"` when nothing is stored |
| Choice persists | `localStorage["riseup-revenue-desk:lang"]` = `hy` \| `ru` \| `en`; `document.documentElement.lang` follows the choice |
| Switch anywhere | top-bar language menu (Հայ / Рус / Eng) and Settings → Language & display |
| No hard-coded UI text | every string comes from a dictionary; `en.ts` defines the `Dict` type, and `hy.ts` / `ru.ts` must implement every key (a missing key fails `tsc`) |
| No hydration mismatch | the UI renders client-side after the language and data are read; until then a neutral boot screen (logo + skeleton) is shown |
| No remote fonts | the system font stack, which renders Armenian script on macOS, Windows, Android and iOS |

## 2. Files

```
apps/revenue-desk/src/lib/i18n/
  en.ts       English dictionary: source of the Dict type
  hy.ts       Armenian dictionary (default)
  ru.ts       Russian dictionary, with the pl()/np() plural helper (one / few / many)
  index.tsx   I18nProvider, useI18n() → { lang, t, f, tx, setLang }, textIn()
apps/revenue-desk/src/lib/format.ts   makeFormat(t): dates, times, numbers, money, durations, relative time
```

Dictionary entries are plain strings or small functions for phrases with numbers. For example, hy
`ago.min(n) → "${n} րոպե առաջ"`, and ru `np(n, "день", "дня", "дней")`.

## 3. Dates, numbers and money

We do **not** rely on `Intl` for formatting. Chromium (and therefore Playwright and many embedded browsers) ships
without full `hy-AM` locale data, and the result varies by browser. `makeFormat(t)` reads all locale pieces from the dictionary:

| Element | hy | ru | en |
|---|---|---|---|
| Long date | 2026 թ. դեկտեմբերի 5 | 5 декабря 2026 г. | 5 December 2026 |
| Short date | 5 դեկ | 5 дек | 5 Dec |
| Weekday (short) | Շբթ | Сб | Sat |
| Today / tomorrow | Այսօր / Վաղը | Сегодня / Завтра | Today / Tomorrow |
| Relative | 9 րոպե առաջ, 2 օրից | 9 мин назад, через 2 дня | 9 min ago, in 2 days |
| Time | 24-hour `14:30` in all languages | | |
| Thousands / decimal | `1 794 000`, `41,1` | `1 794 000`, `41,1` | `1,794,000`, `41.1` |
| Short amounts | 3,4 մլն ֏, 550 հզր ֏ | 3,4 млн ֏, 550 тыс. ֏ | ֏3.4M, ֏550K |
| Currency | AMD as `֏`; USD as `$` | | |

Armenian months are stored in both nominative (`months`, e.g. դեկտեմբեր) and genitive (`monthsGen`, e.g. դեկտեմբերի) forms.
The long date uses the genitive form, as written in Armenian.

**Money:**
- Sale prices are usually in USD and rents in AMD, so each value keeps its own currency.
- Commissions and revenue are always shown in AMD, converted at the rate set in Settings (default 390 ֏ per $1).
- Where a USD price is shown, the AMD equivalent appears as a hint (`≈ 65 520 000 ֏`).

## 4. Demo content in three languages

User-facing demo text is stored as a trilingual `Text` value `{ hy, ru, en }`, so switching language also translates the
demo content. This covers:
- names of agents and clients;
- property titles and descriptions;
- notes, tasks, timeline entries;
- the company's legal name.

When the user edits such a field, the edited value is stored as a plain string in the language it was typed in.
`keepText()` makes sure an **unchanged** field keeps all three translations when the rest of the form is saved.

Example data is clearly fictional:
- Phone numbers use `+374 00 …`, a non-dialable prefix.
- Emails use `example.com`.
- The agency is "Ararat Realty", marked DEMO in the sidebar, the footer and Settings.

## 5. Terminology (glossary)

| Concept | hy | ru | en |
|---|---|---|---|
| Dashboard | Վահանակ | Главная | Dashboard |
| Clients & Leads | Հաճախորդներ (page title: Հաճախորդներ և հայտեր) | Клиенты и заявки | Clients & Leads |
| Lead | Հայտ | Заявка | Lead |
| Properties | Գույքեր | Объекты | Properties |
| Viewing(s) | Դիտումներ | Показы | Viewings |
| Follow-ups | Առաջադրանքներ | Задачи | Follow-ups |
| Analytics | Վերլուծություն | Аналитика | Analytics |
| Settings | Կարգավորումներ | Настройки | Settings |
| Agent | Գործակալ | Агент | Agent |
| Commission (expected / confirmed) | Միջնորդավճար (ակնկալվող / հաստատված) | Комиссия (ожидаемая / подтверждённая) | Commission (expected / confirmed) |
| Sale / Rent | Վաճառք / Վարձակալություն | Продажа / Аренда | Sale / Rent |
| Reserved | Ամրագրված | Бронь | Reserved |
| Won / Lost (stage) | Գործարքը կնքված է / Կորցված | Сделка закрыта / Отказ | Closed won / Closed lost |
| Not connected | Միացված չէ | Не подключено | Not connected |

**Pipeline stages (hy):**

| Stage | Armenian |
|---|---|
| New | Նոր |
| Contacted | Կապ է հաստատվել |
| Qualified | Կարիքը ճշտված է |
| Matched | Գույքեր են առաջարկվել |
| Viewing | Դիտում է նշանակված |
| Negotiation | Բանակցություն |
| Reserved | Ամրագրված |
| Won | Գործարքը կնքված է |
| Lost | Կորցված |

Armenian punctuation is used in Armenian text:
- `։` (verjaket) ends a sentence;
- `՝` is used in labels such as «Դիտումներ՝ առաջիկա 7 օր»;
- `«»` are the quotation marks.

## 6. Layout considerations for Armenian

Armenian words are noticeably longer than English. The layout was adjusted and checked at 1440, 1280, 1024, 768 and 390 px:

- KPI labels wrap to two lines (`line-clamp-2`) instead of being cut.
- The sidebar label is the short form «Հաճախորդներ»; the page title keeps the full form.
- Filter buttons truncate their value with an ellipsis and never widen the page. Toolbars wrap.
- Detail rows let the label wrap while the value (money, agent) stays on one line.
- The viewing day label column was widened to fit «Երք, 8 դեկ».

## 7. Verification

- Automated smoke run over 3 languages × 5 widths × all routes:
  - **horizontal overflow:** 0 pages;
  - **console errors:** only the expected 404 on the deliberately missing route `/nope`.
- **English leftovers** in hy/ru: the check flags ASCII words of three or more letters. The only hits are proper names:
  - List.am, Google, Facebook / Meta, Instagram, WhatsApp, Telegram;
  - `example.com` emails;
  - the language's own name "English" in the language switcher.
- Armenian is retained after a page reload (automated flow check).

## 8. Known limitations

- The browser's native date/time picker (`<input type="datetime-local">`) follows the **operating system / browser locale**, not the app language. For example, it can show `12/05/2026, 02:30 PM` in an English OS. All dates the app renders itself follow the selected language.
- CSV exports are UTF-8 with a BOM so Excel displays Armenian and Russian correctly; headers follow the selected language.
- Text typed by the user is not translated.
