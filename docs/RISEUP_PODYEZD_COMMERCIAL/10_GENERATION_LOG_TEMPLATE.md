# 10 — GENERATION LOG TEMPLATE
## RISEUP — «Մուտքը» · Գեներացիաների մատյան

**Ինչու.** Մատյանը ցույց է տալիս, թե որ prompt-ն ու settings-ն են աշխատել, կանխում է նույն սխալի կրկնությունը և թույլ է տալիս մոնտաժողին (կամ Claude Code-ին) գտնել ընտրված take-երը։

**Կանոններ**
1. Յուրաքանչյուր գեներացիա (նույնիսկ ձախողված) մեկ տող է։
2. Prompt-ի ամեն փոփոխություն նոր տարբերակ է (`P1`, `P2`…). փոփոխությունը նկարագրել «Prompt delta» սյունակում։
3. Ֆայլի անունը ըստ 00, բաժին 9-ի։
4. Ընտրված take-ը նշել `SEL`, մերժվածը՝ `REJ` + պատճառ։
5. Credit-ները գրանցել այնպես, ինչպես ցույց է տալիս Flow-ը։

Պատճենել այս ֆայլը `RISEUP_PODYEZD_ASSETS/09_GENERATION_LOG/` և լրացնել։

---

## 1. Ամփոփ վահանակ

| Asset | Կարգավիճակ | Փորձեր | Ընտրված ֆայլ | Credit-ներ | Gate |
|---|---|---|---|---|---|
| REF_01 | ☐ Not started / ☐ In progress / ☐ Approved | | | | G1 |
| REF_02 | | | | | G1 |
| REF_03 | | | | | G1 |
| REF_05 | | | | | G2 |
| REF_04 | | | | | G2 |
| V01 | | | | | G3 / G4 |
| V02 | | | | | G5 |
| REF_06 / REF_07 | | | | | G5 |
| V03 | | | | | G5 |
| REF_08 | | | | | G5 |
| V04 | | | | | G5 |
| REF_09 | | | | | G5 |
| V05 | | | | | G5 |
| REF_10 | | | | | G5 |
| V06 | | | | | G5 |
| REF_11–REF_14 | | | | | G6 |
| V07–V10 | | | | | G6 |
| V11 (կամ V01 rev.) | | | | | G6 |
| V12 (optional, Hook B) | | | | | — |
| VO1 / VO2 / VO3A / VO3B | | | | | G7 |
| SFX | | | | | G7 |
| Music | | | | | G7 |
| Upscale | | | | | G8 |

---

## 2. Image generation log

| # | Ամսաթիվ | Asset ID | Prompt ver. | Prompt delta | Model | Aspect / Res | Attached refs | Edit of | Outputs | Ֆայլ(եր) | Արդյունք | Խնդիրներ | Ուղղում հաջորդի համար |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2026-12-__ | REF_01 | P1 | — (04-ի բնօրինակ) | Nano Banana 3 | 9:16 / 2K | — | — | 4 | REF_01_EXT_DOOR_AJAR_v01–v04 | REJ / SEL | | |
| 2 | | | | | | | | | | | | | |
| 3 | | | | | | | | | | | | | |

**Օրինակ (լրացված տող)**

| # | Ամսաթիվ | Asset ID | Prompt ver. | Prompt delta | Model | Aspect / Res | Attached refs | Edit of | Outputs | Ֆայլ(եր) | Արդյունք | Խնդիրներ | Ուղղում հաջորդի համար |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 | 2026-12-12 | REF_01 | P2 | «rust bloom» → «light rust bloom only along the bottom 15 cm» | Nano Banana 3 | 9:16 / 2K | — | — | 4 | REF_01_..._v05–v08 | v07 SEL | v05: intercom-ի վրա թվեր | v07-ի intercom-ը մաքրել edit-ով |

---

## 3. Video generation log

| # | Ամսաթիվ | Video ID | Shot | Prompt ver. | Prompt type (D / E / F) | Prompt delta | Model | Mode | Start frame | End frame | Length | Res | Aspect | Outputs | Seed (եթե կա) | Credit-ներ | Ֆայլ(եր) | ffprobe (res / fps / bitrate) | Արդյունք | Խնդիրներ (05-ի H-ի տերմիններով) | Ուղղում |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2026-12-__ | V01 | S01 | P1 | D | — | Omni Flash 1.2 | Frames to Video (first+last) | REF_01 | REF_02 | 5 s | 360p | 9:16 | 2 | | | V01_S01_DOOR_OPEN_omni12_360p_t01–t02 | | | | |
| 2 | | | | | | | | | | | | | | | | | | | | | |
| 3 | | | | | | | | | | | | | | | | | | | | | |

**Take-ի գնահատման ձև (յուրաքանչյուր թեկնածու take-ի համար)**

```
Take:            V01_S01_DOOR_OPEN_omni12_360p_t02
Օգտագործելի հատված: source 00:00 → 02:07 (կադր 0–55)
Realism (1–5):           _
Door physics (1–5):      _
Architecture (1–5):      _
Lighting (1–5):          _
Camera motion (1–5):     _
Visual quality (1–5):    _
Continuity (1–5):        _
Ընդհանուր:              _/35   (Pass ≥ 28, և ոչ մի կետ < 3)
Կադրեր խնդիրներով:       ___
Post-ում ուղղելի՞:        Այո / Ոչ — ինչպես՝ ___
Որոշում:                 SEL / REJ / BACKUP
```

---

## 4. Audio generation log

| # | Ամսաթիվ | Ֆայլ | Տեքստ (ճշգրիտ TTS input) | Model | Voice | Stability | Tags | Take | Տևողություն | Պատուհան (06) | Արտասանության խնդիրներ | Բնիկ խոսողի ստուգում | Արդյունք |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2026-12-__ | VO1 | Ներսը միշտ ավելի գեղեցիկ է, քան մուտքը։ | Eleven v3 | | Natural | — | 01 | _._ s | 2.4–2.5 s | | | |
| 2 | | VO2 | Բայց հաճախորդը տեսնում է միայն մուտքը։ | | | | | | | 2.2–2.3 s | | | |
| 3 | | VO3A | Ձեր Ինստագրամը ձեր բիզնեսի մուտքն է։ | | | | | | | 1.9–2.0 s | | | |
| 4 | | VO3B | Թող այն ցույց տա ձեր իրական մակարդակը։ | | | | | | | 2.1–2.2 s | | | |

| # | Ամսաթիվ | SFX / Music ֆայլ | Prompt | Գործիք | Take | Տևողություն | Լիցենզիա | Արդյունք |
|---|---|---|---|---|---|---|---|---|
| 1 | | SFX_DOOR_STEEL_OPEN | (06, 7.2) | ElevenLabs SFX | | | | |
| 2 | | | | | | | | |

---

## 5. Upscale log

| # | Clip | Source res | Մեթոդ | Output res | Handle-ներ | Artifact-ներ (waxy / sharpen / shimmer) | Համեմատություն V01-ի վրա | Արդյունք |
|---|---|---|---|---|---|---|---|---|
| 1 | V01 SEL | | Flow upscale | 1080×1920 | ±12 | | | |
| 2 | V01 SEL | | Post upscaler (անվանում) | 1080×1920 | ±12 | | | |
| 3 | V01 SEL | | Lanczos + grain | 1080×1920 | ±12 | | | |

---

## 6. Problems & lessons (կուտակային)

| # | Խնդիր | Որտեղ | Պատճառ (ենթադրություն) | Ինչն աշխատեց | Կիրառել նաև |
|---|---|---|---|---|---|
| 1 | | | | | |

---

## 7. Credit budget tracker

| Փուլ | Պլանավորված փորձեր | Իրական փորձեր | Credit-ներ (պլան) | Credit-ներ (իրական) | Նշում |
|---|---|---|---|---|---|
| Phase 1 (REF_01–03) | 10–18 image | | | | |
| Phase 2 (REF_04–05) | 9–16 image | | | | |
| Phase 3–4 (V01) | 2–4 draft + 2–4 final | | | | |
| Phase 5 (V02–V06 + REF_06–10) | ~10–15 video + ~15 image | | | | |
| Phase 6 (V07–V11 + REF_11–14) | ~6–10 video + ~8 image | | | | |
| Phase 8 (upscale) | ~11 clip | | | | |
| **Ընդամենը** | | | | | |
