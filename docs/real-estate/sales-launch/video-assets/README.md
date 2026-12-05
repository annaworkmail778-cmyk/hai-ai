# video-assets — որտեղ դնել յուրաքանչյուր ֆայլ

Բոլոր ֆայլերը **ճիշտ այս անուններով**։ Remotion կաղապարը (`../video-project`) դրանք գտնում է անունով։ Ստուգեք՝
```bash
cd docs/real-estate/sales-launch/video-project && npm install && npm run check
```
Բացակայող ֆայլը նախադիտման մեջ երևում է կարմիր **MISSING** էկրանով։ `npm run render:*`-ը **հրաժարվում է** վերջնական տեսանյութ ստեղծել, քանի դեռ ինչ-որ բան բացակայում է։

## 1. AI B-roll → `ai-generated/` (prompt-ները՝ `../08_AI_VIDEO_GENERATION_PROMPTS.md`)

| Ֆայլ | Ձևաչափ | Պարտադիր |
|---|---|---|
| `demo-16x9/D-S01a-phone-chaos.mp4` | 16:9, ≥1920×1080, 4+ վ | ✅ |
| `demo-16x9/D-S01b-agent-overload.mp4` | 16:9, 3+ վ | ✅ |
| `demo-16x9/D-S01c-empty-desk.mp4` | 16:9, 3+ վ | ✅ |
| `demo-16x9/D-S02-brand-backdrop.mp4` | 16:9, 4+ վ | ընտրովի (կա կոդային ֆոն) |
| `demo-16x9/D-S03-agent-calm.mp4` | 16:9, 2+ վ | ✅ |
| `demo-16x9/D-S04-apartment.mp4` | 16:9, 2+ վ | ✅ |
| `demo-16x9/D-S05-viewing.mp4` | 16:9, 2+ վ | ✅ |
| `demo-16x9/D-S06-owner.mp4` | 16:9, 2+ վ | ✅ |
| `demo-16x9/D-S07-city-dusk.mp4` | 16:9, 14 վ (կամ loop) | ընտրովի (կա կոդային ֆոն) |
| `reel-9x16/R-S01-agent-leaves.mp4` | 9:16, ≥1080×1920, 4+ վ | ✅ |
| `reel-9x16/R-S02a-phone-hand.mp4` | 9:16, 3+ վ | ✅ |
| `reel-9x16/R-S02b-papers.mp4` | 9:16, 3+ վ | ✅ |
| `reel-9x16/R-S03-owner-laptop.mp4` | 9:16, 2+ վ | ✅ |
| `reel-9x16/R-S04-cta-backdrop.mp4` | 9:16, 9 վ | ընտրովի (կա կոդային ֆոն) |
| `transitions/T01…T03-*-{16x9,9x16}.mp4` | | ընտրովի (կաղապարը օգտագործում է կոդային fade) |

## 2. Էկրանի ձայնագրություններ → `screen-recordings/` (ուղեցույց՝ `../07_DEMO_RECORDING_GUIDE.md`)

| Ֆայլ | Պարտադիր | Եթե չկա |
|---|---|---|
| `demo/D-UI-02-dashboard.mp4` | ✅ | օգտագործվում է իրական էկրանի նկարը `references/ui-stills/01-dashboard.png` |
| `demo/D-UI-03-client.mp4` | ✅ | `03-client-profile.png` |
| `demo/D-UI-04-matching.mp4` (≥13 վ) | ✅ | `03-client-profile.png`, `05-property.png` |
| `demo/D-UI-05-viewings.mp4` | ✅ | `06-viewings-calendar.png` |
| `demo/D-UI-06-analytics.mp4` | ✅ | `09-analytics-deals.png` |
| `demo/D-UI-07-dashboard-wide.mp4` | ընտրովի | — |
| `reel/R-UI-01-dashboard.mp4` … `R-UI-04-viewings.mp4` (390×844) | ✅ | — |

> Նկարով փոխարինումը միայն պահուստ է. տեսանյութը ավելի կենդանի է իրական ձայնագրությամբ։

## 3. Ձայն → `voiceover/` (տեքստերը՝ `../09_ELEVENLABS_VOICEOVER_HY.md`)

| Պանակ | Ֆայլեր |
|---|---|
| `voiceover/demo/` | `D01.wav` … `D07.wav` |
| `voiceover/reel/` | `R01.wav` … `R04.wav` |
| `voiceover/short/` | `S01.wav`, `S02.wav` (ընտրովի) |

WAV 48 kHz (կամ MP3 ≥192 kbps. այդ դեպքում փոխեք ընդլայնումը `video-project/src/timeline.json`-ում)։ Սկզբում և վերջում լռություն չթողնել։

## 4. Երաժշտություն և ձայնային էֆեկտներ

| Ֆայլ | Նշում |
|---|---|
| `music/bed.mp3` | Մեկ ֆոնային թրեք, ≥ 90 վ, **լիցենզիայով** (Artlist, Epidemic Sound, YouTube Audio Library-ի թույլատրված թրեքեր)։ Պահեք լիցենզիայի ապացույցը `music/LICENSE.txt`-ում։ |
| `sound-effects/*.wav` | whoosh, click, riser, hit. ընտրովի, տեղադրում եմ մոնտաժի ժամանակ։ |

## 5. Արդեն պատրաստ

| Պանակ | Ինչ կա |
|---|---|
| `logos/` | RISEUP-ի իրական լոգոն. `riseup-logo-black-bg.png`, `riseup-logo-white-bg.png` (բնօրինակներ), `riseup-r-on-dark.png` (թափանցիկ, մուգ ֆոնի համար), `riseup-r-on-light.png` (թափանցիկ, բաց ֆոնի համար), նաև `-256` փոքր տարբերակներ |
| `fonts/` | Հավելվածի տառատեսակները (Inter, Noto Sans Armenian), որ տեսանյութը համապատասխանի ապրանքին |
| `references/ui-stills/` | 9 իրական էկրանի նկար (2880×1800, ներկայացման ռեժիմ) |

## 6. Արդյունք → `exports/`

Այստեղ կհայտնվեն վերջնական MP4-երը (`npm run render:demo` և այլն)։ Դրանք մեծ են, ուստի git-ում չեն պահվում (`.gitignore`)։

## Ինչպես ինձ փոխանցել ֆայլերը

Լավագույն տարբերակը՝ մեկ ZIP, **նույն պանակային կառուցվածքով**, օրինակ՝
```
riseup-video-assets.zip
├── ai-generated/demo-16x9/D-S01a-phone-chaos.mp4
├── screen-recordings/demo/D-UI-03-client.mp4
├── voiceover/demo/D01.wav
└── music/bed.mp3
```
Կարելի է ուղարկել մասերով (օր.՝ նախ ձայնը, հետո AI կադրերը)։ Եթե ZIP-ը շատ մեծ է (>100 MB), ձայնագրությունները էքսպորտ արեք H.264 ~20 Mbps։

---

## Ինչ է օգտագործվել վերջնական մոնտաժում (2026-12-05)

| Տեսակ | Ֆայլ | Նշում |
|---|---|---|
| Էկրանի ձայնագրություն, desktop | `screen-recordings/demo/D-UI-full.mp4` | Մեկ շարունակական ձայնագրություն (89 վ), վերաէնկոդավորված 2016×1266, 30 fps։ Կադրերը կտրված են `timeline.json`-ում (`startFrom`) |
| Էկրանի ձայնագրություն, mobile | `screen-recordings/reel/R-UI-full.mp4` | 27 վ, 664×1438, 30 fps |
| AI B-roll | `ai-generated/demo-16x9/D-S*.mp4`, `ai-generated/reel-9x16/R-S*.mp4` | Վերանվանված ըստ սցենաների |
| Անցումներ | `ai-generated/transitions/T01…T03-*-9x16.mp4` | Օգտագործվել են T01 (demo + reel) և T02 (reel)՝ «screen» խառնմամբ |
| Ձայն | `voiceover/{demo,reel,short}/*.mp3` | Տեսարանների տևողությունները հարմարեցված են իրական ձայնին |
| Լոգո | `logos/riseup-r-on-dark.png`, `logos/riseup-r-on-light.png` | Ձայնագրություններում հին նշանը ծածկված է իրական լոգոյով (`video-project/scripts/make-logo-patch.py`) |
| Երաժշտություն | `music/bed.mp3` | **Դեռ չկա.** ավելացնելուց հետո `npm run render:*` |
