# 04 — Customer Pain Points

Labels: [F] fact, [E] estimate, [A] assumption, [H] hypothesis (see `02` §0).

**Status: every pain below is a hypothesis for the Armenian market until interviews confirm it.** The international evidence in `02` §4 makes these pains *likely*, not proven. The ranking will be redone after 10 interviews (`14`).

## 1. Pain ranking — Developers (Segment A)

Score = Severity × Frequency × Money (each 1–5), max 125.

| # | Pain | Who feels it | Severity | Frequency | Money | Score | Evidence | What it costs [E] |
|---|---|---|---|---|---|---|---|---|
| D1 | **Paid inquiries answered late or never** (evenings, weekends, DMs that never reach sales) | Owner, marketing | 5 | 5 | 5 | **125** | [H]; intl. R15–R18 | If 10–30% of 255 unique inquiries/month get no timely contact, that is 25–75 buyers a month. At 1.7% inquiry-to-sale [A], that is **0.4–1.3 lost sales a month** (AMD 14–46M in revenue). |
| D2 | **No follow-up after the first call** | Sales head | 5 | 5 | 4 | **100** | [H]; most buyers need several touches [H] | Buyers "thinking about it" go to a competitor's project |
| D3 | **The owner can't see where buyers are lost** (no funnel by source or manager) | Owner | 4 | 5 | 4 | **80** | [H] | Wrong ad budget decisions; no coaching |
| D4 | **Ad money judged by cheap leads, not sales** | Owner, marketing | 4 | 4 | 5 | **80** | [H]; CPL ≠ sales R21 | Budget goes to channels that bring cheap, low-intent inquiries |
| D5 | **Buyer history lives in managers' personal phones**; it leaves when they leave | Owner | 4 | 3 | 4 | **48** | [H] | Lost pipeline on staff turnover |
| D6 | **Unit availability out of sync** (two managers promise the same flat; the site shows sold units) | Sales head | 4 | 3 | 3 | **36** | [H]; existing demo concept `src/content/projects/real-estate-sales-platform.ts` | Embarrassment, lost trust, double booking |
| D7 | **Manual reporting** (sales head compiles Excel weekly) | Sales head | 2 | 5 | 2 | **20** | [H] | ~10–15 h/month [E] |
| D8 | **Repetitive questions** (price, payment plan, location, mortgage) take manager time | Managers | 2 | 5 | 2 | **20** | [H] | Time, slower first replies |

## 2. Pain ranking — Agencies (Segment B)

| # | Pain | Severity | Frequency | Money | Score | Notes |
|---|---|---|---|---|---|---|
| G1 | Inquiries on portals/Instagram answered late; the agent is busy at a viewing | 4 | 5 | 3 | **60** | Commission per deal ~AMD 0.75M [E] |
| G2 | The owner has no visibility of agents' pipelines; clients leave with agents | 4 | 4 | 3 | **48** | Agents act as freelancers [H] |
| G3 | Buyer not matched to other suitable listings when the first is gone | 3 | 4 | 3 | **36** | Needs a listing database (heavier build) |
| G4 | Listing duplication across portals; manual reposting | 2 | 5 | 2 | **20** | Portal APIs are unknown [GAP] |
| G5 | Upcoming realtor law: contracts, registry, reporting | 3 | 1 | 2 | **6** now | Only if the draft law is adopted [H, R11] |

**Reading:** the developer pains (D1–D4) are both **bigger in money** and **solvable with the same small product**. Agency pain G1 is the same product, sold cheaper.

## 3. Root causes (why the pain persists)

| Root cause | Consequence | What fixes it |
|---|---|---|
| Inquiries arrive in 5–8 places owned by different people | Nobody owns the whole stream | One intake, with a named owner per inquiry |
| No clock on a lead | Lateness is invisible | Timer + escalation + a daily report |
| Follow-up depends on memory | Leads die quietly | Automatic reminders + a required "lost reason" |
| Marketing and sales data are separate | Ads are judged on CPL | Join source, spend and outcome |
| Tools were installed but never adopted | "We have Bitrix, nobody uses it" [H] | Mobile-first, Telegram-native, a weekly review by RISEUP |

## 4. Language buyers use (for the sales copy) [H]

Test these phrases in interviews. If they don't resonate, replace them.

- HY: «Հայտերը կորչում են», «Ո՞վ պատասխանեց և երբ», «Ինստագրամի հաղորդագրությունները մնում են անպատասխան»
- RU: «Заявки теряются», «Никто не перезвонил», «Не понимаю, какая реклама продаёт»
- EN: "Leads fall through the cracks", "Who answered and when?", "Which ads actually sell apartments?"

## 5. What the customer must tell us (the data needed to prove pain)

1. Inquiries per month, by channel (even an estimate).
2. Sales per month (units) and average unit price.
3. Ad spend per month, by channel.
4. Number of sales managers; working hours; weekend coverage.
5. Current tool(s) for leads.
6. One recent example of a buyer who was lost, and why.

The **Response Benchmark** (`14` §6) gives us item 0, *their real response time*, before the first meeting. That is the strongest opener we have.
