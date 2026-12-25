# 06 — ELEVENLABS VOICEOVER AND SOUND
## RISEUP — «Մուտքը» · Հայերեն voiceover · 9 ձայնային շերտ · Երաժշտության brief

---

## 1. Ձայնի կերպար (Voice direction)

**Ով է խոսում.** Ոչ թե հաղորդավար, ոչ թե գովազդային «announcer», այլ հանգիստ, վստահ մարդ, որը գիտի գաղտնիքը և կիսվում է այն միայն ձեզ հետ։ Կարծես կանգնած է ձեր կողքին, դռան մոտ, և ցածր ձայնով ասում է ակնհայտը։

| Հատկանիշ | Ուղղություն |
|---|---|
| Լեզու | Արևելահայերեն, բնական երևանյան արտասանություն (գրական նորմ, առանց բարբառային կամ արևմտահայերեն հնչյունափոխության) |
| Տեմբր | Խորը, տաք baritone (հիմնական). այլընտրանք՝ ցածր, տաք կանացի alto (A/B թեստի համար) |
| Տարիք (զգացողություն) | 35–50 |
| Տոն | Հանգիստ, վստահ, կինեմատոգրաֆիկ, բայց զրուցային. պրեմիում, զուսպ |
| Էմոցիա | Կառավարվող ջերմություն. մի փոքր ժպիտ ձայնի մեջ առաջին տողում, լրջություն երկրորդում, համոզմունք երրորդում |
| Ինչից խուսափել | Ռադիոյի «վաճառող» ինտոնացիա, ծանր դրամատիզմ, շշուկ, ուռճացված դադարներ, «AI-ի» մետաղական հնչողություն, անգլերենի ակցենտ |
| Տեմպ | Հանգիստ, բայց ոչ դանդաղ. մոտ 5–5.5 վանկ/վրկ |
| Պրոքսեմիկա | Մոտ միկրոֆոնի, ինտիմ, բայց ոչ proximity-boom |

## 2. ElevenLabs կարգավորումներ

| Կարգավորում | Արժեք | Կարգավիճակ |
|---|---|---|
| Model | **Eleven v3** | Հաստատված. հայերենը (HYE) Eleven v3-ի 74 լեզուների ցանկում է ([ElevenLabs: supported languages](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support)) |
| Eleven v4 | Կարելի է փորձել, եթե հայերենը նշված է դրա լեզուների ցանկում | **Չստուգված.** ElevenLabs-ը v4-ը անվանում է ամենավերջին մոդելը, իսկ v3-ը՝ նախորդ ([ElevenLabs: models](https://elevenlabs.io/docs/help-center/technical/what-models-do-you-offer-and-what-is-the-difference-between-them)), բայց v4-ի հայերենը չենք հաստատել |
| Stability (v3) | **Natural**. եթե ակցենտը կամ տեմբրը «լողում» է take-երի միջև՝ **Robust** | Առաջարկ |
| Voice | (1) Voice Library-ում ֆիլտր՝ Armenian, ընտրել բնիկ խոսողի ձայն. (2) **լավագույնը**՝ Professional Voice Clone երևանցի պրոֆեսիոնալ voice actor-ից՝ գրավոր համաձայնությամբ և լիցենզիայով | Առաջարկ |
| Audio tags (v3) | Փորձել առանց tag-երի։ Եթե պետք է, մեկ tag տողի սկզբում (օր.՝ `[calm]`)։ Եթե tag-ը կարդացվում է բարձրաձայն կամ փոխում է ակցենտը, հանել | Առաջարկ, ստուգել |
| Դադարներ | Կետադրությամբ և **առանձին ֆայլերով** (ոչ թե break tag-երով) | Առաջարկ |
| Output | WAV 48 kHz (եթե հասանելի է), այլապես ամենաբարձր որակի ֆորմատը | Առաջարկ |
| Take-եր | 4–6 take յուրաքանչյուր ֆայլի համար | Առաջարկ |

## 3. Վերջնական սցենար timecode-ներով

Timecode՝ `SS:FF` @ 24fps (00:00 = ֆիլմի սկիզբ)։

| Ֆայլ | Տեքստ (on-screen / սցենար) | In | Out | Թիրախային տևողություն | Կադր |
|---|---|---|---|---|---|
| **VO1** | «Ներսը միշտ ավելի գեղեցիկ է, քան մուտքը։» | 02:15 | 05:03 | 2.4–2.5 վրկ | S02 (լոբբի) |
| **VO2** | «Բայց հաճախորդը տեսնում է միայն մուտքը։» | 13:15 | 15:22 | 2.2–2.3 վրկ | S06A → S06B |
| **VO3A** | «Ձեր Instagram-ը ձեր բիզնեսի մուտքն է։» | 16:06 | 18:06 | 1.9–2.0 վրկ | S06B → S07 |
| **VO3B** | «Թող այն ցույց տա ձեր իրական մակարդակը։» | 18:15 | 20:20 | 2.1–2.2 վրկ | S07 |

**Ճկունության կանոն.** Timecode-ները թիրախային են։ Եթե լավագույն take-ը ±0.3 վրկ տարբերվում է, **շարժվում է պատկերը, ոչ թե ձայնը ձգվում**. S06A/S06B-ը կարելի է փոխել ±6 կադրով, իսկ S07-ի ներքին timing-ը՝ ազատ։ Time-stretch՝ առավելագույնը ±5%։ Ընդհանուր տևողությունը՝ 22.0 ± 0.5 վրկ։

## 4. Տող առ տող delivery notes

### VO1 — «Ներսը միշտ ավելի գեղեցիկ է, քան մուտքը։»
- **Իմաստ.** Դիտարկում, գրեթե ժպիտով։ Ոչ թե բացահայտում, այլ «դուք էլ գիտեք սա»։
- **Շեշտ.** Թեթև շեշտ «Ներսը»-ի և «մուտքը»-ի վրա (հակադրության զույգ)։
- **Դադար.** Կարճ (~0.15 վրկ) ստորակետից հետո՝ «…գեղեցիկ է, | քան մուտքը»։
- **Ինտոնացիա.** Վերջում իջնող, հանգիստ։
- **Ամենամեծ ռիսկը.** «Ավելի գեղեցիկ» արտահայտության վրա ավելորդ «վաճառողի» ոգևորություն։

### VO2 — «Բայց հաճախորդը տեսնում է միայն մուտքը։»
- **Իմաստ.** Ճշմարտության պահ. ավելի ցածր, ավելի դանդաղ, առանց ողբերգության։
- **Շեշտ.** «միայն»-ի վրա (տրամաբանական շեշտ)։
- **Դադար.** «Բայց»-ից հետո շատ կարճ միկրոդադար (~0.1 վրկ)։
- **Ինտոնացիա.** Հարթ, վերջում թեթև իջնող։

### VO3A — «Ձեր Instagram-ը ձեր բիզնեսի մուտքն է։»
- **Իմաստ.** Գլխավոր ուղերձ. պարզ, վստահ, ինչպես փաստ։
- **Շեշտ.** «մուտքն է»-ի վրա (դա խաղի բանալին է)։
- **Հնչյունական կապ.** «մուտքն է»՝ առանց դադարի (/mutkʰn‿ɛ/)։
- **Ինտոնացիա.** Վերջում վճռական իջնող։

### VO3B — «Թող այն ցույց տա ձեր իրական մակարդակը։»
- **Իմաստ.** Հրավեր, ոչ թե հրաման։ Տաք, մի փոքր ավելի բաց ձայն։
- **Շեշտ.** «իրական»-ի վրա։
- **Ինտոնացիա.** Վերջում հանգիստ «փակող» իջնող, որը պատրաստում է լոգոյի ձայնին։

## 5. Արտասանության ուղեցույց

Հայերենում բառային շեշտը սովորաբար վերջին վանկի վրա է։ Բացառություն՝ բառը, որը վերջանում է **ը**-ով։ Այդ դեպքում շեշտը նախավերջին վանկի վրա է։

| Բառ | Շեշտ (մեծատառը՝ շեշտված վանկ) | Նշում |
|---|---|---|
| Ներսը | ՆԵՐՍ-ը | վերջնական «ը»-ն թույլ է |
| միշտ | ՄԻՇՏ | |
| ավելի | ա-վե-ԼԻ | |
| գեղեցիկ | գե-ղե-ՑԻԿ | «ղ»-ն լրիվ, ոչ թե «գ» |
| մուտքը | ՄՈՒՏՔ-ը | «ք»-ն շնչեղ է (/kʰ/) |
| հաճախորդը | հա-ճա-ԽՈՐԴ-ը | «ճ»-ն ոչ շնչեղ, «խ»-ն լրիվ |
| տեսնում | տես-ՆՈՒՄ | |
| միայն | մի-ԱՅՆ | |
| Instagram-ը | ին-ստա-ԳՐԱՄ-ը | Բնական հայկական արտասանություն, ոչ թե անգլերենի ակցենտով «ˈɪnstəɡræm» |
| բիզնեսի | բիզ-նե-ՍԻ | |
| մուտքն է | ՄՈՒՏՔՆ‿է | կապակցված |
| Թող | ԹՈՂ | «թ»-ն շնչեղ (/tʰ/), «ղ»-ն լրիվ |
| ցույց տա | ՑՈՒՅՑ տա | |
| իրական | ի-րա-ԿԱՆ | |
| մակարդակը | մա-կար-ԴԱԿ-ը | |

**TTS input-ի հնարքներ (on-screen տեքստը չի փոխվում)**

| Խնդիր | ElevenLabs-ին տրվող տեքստ |
|---|---|
| «Instagram-ը»-ն կարդացվում է անգլերեն ակցենտով կամ գծիկի վրա կանգ է առնում | `Ձեր Ինստագրամը ձեր բիզնեսի մուտքն է։` |
| «մուտքն է»-ն բաժանվում է | `Ձեր Ինստագրամը ձեր բիզնեսի մուտքնէ։` (միայն TTS-ի համար) |
| Ստորակետից հետո դադարը շատ երկար է | Փորձել առանց ստորակետի՝ `Ներսը միշտ ավելի գեղեցիկ է քան մուտքը։` |
| Երկրորդ տողի «Բայց»-ը չափազանց ընդգծված է | `Բայց հաճախորդը տեսնում է միայն մուտքը։` → նոր take, տարբեր stability |

> Հայերեն տեքստը պատճենել **միայն** այս ֆայլից կամ 00-ից. ստուգել, որ վերջակետը «։» (հայերեն վերջակետ) է, ոչ թե «:» կամ «.»։

## 6. Գեներացվող ֆայլեր

| Ֆայլ | Բովանդակություն | Take-եր | Նշում |
|---|---|---|---|
| `VO1_NERSY_take01…06.wav` | VO1 | 4–6 | |
| `VO2_BAYTS_take01…06.wav` | VO2 | 4–6 | |
| `VO3A_INSTAGRAM_take01…06.wav` | VO3A | 4–6 | |
| `VO3B_TOGH_take01…06.wav` | VO3B | 4–6 | |
| `VO3_FULL_take01…04.wav` | VO3A + VO3B մեկ ֆայլում | 3–4 | Եթե առանձին ֆայլերը չեն հնչում որպես մեկ միտք, սա ավելի բնական կապ է տալիս. դադարը կտրվում է մոնտաժում |
| `VO_ALT_FEMALE_*.wav` | Բոլոր 4 տողը alto ձայնով | 2–3 | Միայն եթե պլանավորվում է A/B թեստ |

**Voice consistency.** Բոլոր ֆայլերը՝ նույն ձայնով, նույն մոդելով, նույն stability-ով, նույն օրը։ Settings-ը գրանցել log-ում։ Չխառնել տարբեր ձայների take-եր։ Speed/time-stretch չանել ±5%-ից ավելի։

**Ընտրության չափանիշներ.** (1) արտասանությունը բնական է բնիկ երևանցու համար, (2) ոչ մի «մետաղական» artifact կամ շնչառության կտրվածք, (3) տևողությունը պատուհանի մեջ է, (4) 4 ֆայլը հնչում են որպես մեկ նիստ։ **Պարտադիր**՝ վերջնական take-երը լսել տալ առնվազն 2 բնիկ խոսողի։

**VO post-processing (մոնտաժում).** High-pass 70 Hz, մեղմ de-ess (5–7 kHz), compression 2:1–3:1 (gain reduction ≤ 4 dB), կարճ և թույլ room/plate reverb (pre-delay 20 ms, decay ≤ 0.6 վրկ, wet ≤ 8%), որպեսզի ձայնը «նստի» երաժշտության մեջ, բայց մնա պատմողի ինտիմ ձայն։

---

## 7. Ձայնային դիզայն — 9 շերտ

| # | Շերտ | Որտեղ | Բնույթ | Աղբյուր |
|---|---|---|---|---|
| 1 | **Exterior winter ambience** | S01, S03A, S04A, S06B | Ցածր քամի, ձյան խլացնող լռություն, շատ թույլ օդի «շշուկ» | ElevenLabs SFX / գրադարան |
| 2 | **Distant city atmosphere** | S01, S06B | Հեռավոր, ցածր քաղաքային hum, մեկ հեռավոր մեքենա (առանց շչակի) | ElevenLabs SFX / գրադարան |
| 3 | **Door mechanics & creak** | S01 (00:04–02:06), S04A (08:00–08:12), S06B (15:00–16:12) | Ծանր պողպատե դռան ցածր ճռռոց, ծխնու մետաղ, լատչի թույլ կլիկ. փայտե դռան կարճ ճռռոց (S04A). ժալյուզու գլորում (S03A) | ElevenLabs SFX + Foley |
| 4 | **Cinematic LF impact on reveal** | 02:06 (T1 burst peak) | Փափուկ, խորը «շունչ» 30–50 Hz, դանդաղ attack, 1.5 վրկ decay. ոչ թե trailer «BRAAM» | ElevenLabs SFX / sound design |
| 5 | **Original orchestral / duduk-inspired texture** | 02:06 → 22:00 | Տես բաժին 9 | Original cue |
| 6 | **Restaurant ambience** | S03B (06:06–08:00) | Դատարկ ռեստորանի տաք room tone, բյուրեղի մեղմ զնգոց 06:12-ին, մոմի ճտճտոց. **առանց խոսքի** | ElevenLabs SFX / գրադարան |
| 7 | **Subtle product-detail sound** | S04B 09:12, S05c 12:00 | Շատ նուրբ, բարձր, մաքուր «թինգ» (բյուրեղային harmonic), −24 dBFS-ից ցածր | ElevenLabs SFX |
| 8 | **Transition impacts** | 05:12 (smash cut), 06:00 (rising wipe), 08:12 (portal), 10:12 / 11:06 / 12:00 / 12:18 (match cuts), 14:06 (door-edge wipe) | Փափուկ «whoosh» կամ օդի մղում, ցածր «thump», match cut-երի վրա թեթև tick | ElevenLabs SFX |
| 9 | **Premium final brand sound** | 20:00 → 21:12 | Տաք, մաքուր մեկ տոն (felt piano + սինուսային harmonic) + օդի մեղմ «բացում» (դռան բացվելու ձայնի աբստրակտ արձագանք). ավարտվում է մաքուր լռությամբ | Original / sound design |

### 7.1 SFX cue sheet (կադրային ճշգրտությամբ)

| Timecode | Cue | Շերտ | Level (մոտավոր, mix-ում) |
|---|---|---|---|
| 00:00 | Winter ambience + city hum fade-in (4 կադր) | 1, 2 | −30 / −36 dBFS |
| 00:04 | Heavy steel door creak start | 3 | −20 |
| 01:12 → 02:06 | Breath-like riser (reverse air swell) | 4 | −26 → −18 |
| 02:06 | LF bloom impact (burst peak) | 4 | −14 peak |
| 02:12 | Ambience crossfade → lobby room tone (6 կադր) | 1 → 6 | −34 |
| 05:12 | Smash cut՝ wind returns, lobby out (hard) | 1, 8 | −28 |
| 05:12 → 06:06 | Shutter roll (muffled) | 3 | −22 |
| 06:00 | Rising wipe whoosh | 8 | −24 |
| 06:12 | Crystal clink | 6 | −26 |
| 06:06 → 08:00 | Restaurant room tone, candle crackle | 6 | −34 |
| 08:00 → 08:12 | Wooden door creak + latch | 3 | −22 |
| 08:12 | Portal air push | 8 | −24 |
| 09:12 | Product «ting» | 7 | −26 |
| 10:12, 11:06, 12:00, 12:18 | Match-cut ticks | 8 | −28 |
| 13:12 | Music low-pass sweep (12 կադր) | 5 | — |
| 14:06 | Door-edge wipe whoosh (low) | 8 | −26 |
| 14:12 | Winter ambience returns | 1, 2 | −30 |
| 15:00 → 16:12 | Heavy door closing creak, soft settle | 3 | −22 |
| 17:00 → 17:12 | Ambience fade to near silence | 1, 2 | → −50 |
| 20:00 | Brand sound | 9 | −16 peak |
| 21:12 → 22:00 | Clean silence tail | — | — |

### 7.2 ElevenLabs Sound Effects prompts (անգլերեն, copy-paste)

| Ֆայլ | Prompt | Տևողություն |
|---|---|---|
| `SFX_AMB_WINTER_NIGHT` | `Quiet winter night outside an apartment building, soft low wind, the muffled hush of fresh snow, very faint distant city hum, no voices, no traffic horns, no music` | Max (loop) |
| `SFX_AMB_CITY_DISTANT` | `Very distant low city hum at night, one car passing far away on a wet road, muffled by snow, no horns, no voices` | 10 վրկ |
| `SFX_DOOR_STEEL_OPEN` | `A heavy old steel apartment entrance door slowly swinging open, a low deep metallic hinge creak, slight latch release at the start, close perspective, dry` | 3 վրկ |
| `SFX_DOOR_STEEL_CLOSE` | `A heavy old steel door slowly swinging closed and settling gently against its frame without slamming, low metallic creak, soft final thud, close perspective` | 3 վրկ |
| `SFX_SHUTTER_ROLL` | `An old corrugated metal roller shutter rolling up quickly, metallic rattle, muffled as if heard from a few meters away on a snowy street` | 2 վրկ |
| `SFX_DOOR_WOOD_OPEN` | `An old wooden courtyard door opening quickly, a short dry wooden creak and a small iron latch click` | 1.5 վրկ |
| `SFX_LF_BLOOM` | `A deep soft cinematic low-frequency bloom, like a slow warm breath of air pressure, smooth attack, long gentle decay, no distortion, no metallic hit` | 2 վրկ |
| `SFX_RISER_BREATH` | `A soft rising swell of air, like a slow inhale through a doorway, gentle and warm, building for one second, no whistle` | 1.5 վրկ |
| `SFX_WHOOSH_SOFT` | `A soft, short, low air whoosh for a film transition, smooth and elegant, not aggressive` | 1 վրկ |
| `SFX_CRYSTAL_CLINK` | `Two fine crystal wine glasses touching very gently, a single clear delicate clink with a soft natural ring, quiet room` | 1.5 վրկ |
| `SFX_CANDLE_CRACKLE` | `Very quiet crackle of candle wicks burning in a calm room` | 5 վրկ |
| `SFX_ROOM_RESTAURANT` | `Warm quiet room tone of an empty elegant restaurant at night, very faint air, no voices, no cutlery noise, no music` | 5 վրկ |
| `SFX_ROOM_LOBBY` | `Quiet spacious stone hotel lobby room tone at night, soft distant air handling, faint natural reverb, no voices, no music` | 5 վրկ |
| `SFX_TING_PRODUCT` | `A tiny, high, pure crystalline shimmer, like light catching a gemstone, very subtle, short decay` | 1 վրկ |
| `SFX_TICK_MATCH` | `A very soft, short, muted tick with a slight airy tail for a match cut, minimal and elegant` | 0.5 վրկ |

Յուրաքանչյուր prompt-ի համար գեներացնել 3–4 տարբերակ և ընտրել։ ElevenLabs-ի SFX-ների կոմերցիոն օգտագործման պայմանները ստուգել ձեր plan-ում։

---

## 8. Mix spec

| Պարամետր | Արժեք |
|---|---|
| Sample rate / bit depth | 48 kHz / 24-bit |
| Loudness (delivery) | Integrated −14 LUFS (±1), true peak ≤ −1.0 dBTP |
| VO | Միշտ ամենաընթեռնելին. երաժշտությունը VO-ի տակ ducking −6…−8 dB (sidechain կամ ձեռքով) |
| Dynamic | Մի սեղմեք ամեն ինչ. լռությունը (00:00–02:06 և 17:00–20:00) ֆիլմի մասն է |
| Mono compatibility | Ստուգել. շատ հեռախոսներ նվագում են mono-ով |
| Stems | `STEM_VO.wav`, `STEM_MUSIC.wav`, `STEM_SFX.wav`, `STEM_AMB.wav`, `MIX_FULL.wav` |
| Muted viewing | Ֆիլմը պետք է աշխատի առանց ձայնի (captions և վիզուալ պատմություն) |

---

## 9. Երաժշտության brief (original cue)

> **Կանոն.** Ոչ մի կոնկրետ ստեղծագործության կամ կոմպոզիտորի նմանակում։ Չօգտագործել «in the style of [անուն]» ձևակերպում։ Դուդուկը **գործիքային գույն** է, ոչ թե հայտնի մեղեդու մեջբերում։

| Պարամետր | Ուղղություն |
|---|---|
| Տևողություն | 22.0 վրկ (երաժշտությունը սկսվում է 01:12-ին riser-ով, downbeat՝ 02:06) |
| Tempo | **80 BPM** (1 beat = 18 կադր @ 24fps). grid-ը anchored է 02:06-ին, որպեսզի S05-ի բոլոր cut-երը (10:12, 11:06, 12:00, 12:18, 13:12) ընկնեն beat-երի վրա |
| Տոնայնություն | Ցածր, տաք մինոր (օր.՝ D minor), վերջում բացվում է major add9 ակորդով (լուծում լոգոյի վրա) |
| Գործիքներ | Ցածր լարային pad (cello, viola, divisi), **դուդուկի ոգով շնչառական փայտափողային մեղեդի** (original, 3–5 նոտա, legato), felt piano-ի մեղմ ostinato, սինուսային sub, թեթև pizzicato pulse peak-ում |
| Չօգտագործել | Trailer drums, «epic» choir, ամանորյա զանգակներ (jingle bells), EDM drop, ընդհանուր stock-music «inspiring corporate» |

**Կառուցվածք**

| Timecode | Բաժին | Ինչ է հնչում |
|---|---|---|
| 00:00–01:12 | Լռություն | Միայն ambience (երաժշտություն չկա) |
| 01:12–02:06 | Inhale | Riser-ի հետ շատ թույլ sub-drone |
| 02:06 | Bloom | Downbeat. լարային pad-ը մտնում է LF impact-ի հետ |
| 02:06–05:03 | Under VO1 | Միայն pad և թույլ piano. մեղեդի չկա (VO-ի տարածքը) |
| 05:06–08:00 | Motif | Դուդուկի ոգով մոտիվը (3–5 նոտա) պատասխանում է VO1-ին. pulse-ը սկսվում է |
| 08:00–10:12 | Build | Pulse + լարային աճ, մոտիվի կրկնություն ավելի բարձր ռեգիստրում |
| 10:12–13:12 | **Peak** | Ամբողջական, բայց զուսպ. 4 beat՝ 4 match cut. մոտիվի ամենաբաց տարբերակը |
| 13:12 | Drop | Low-pass sweep 12 կադրում, pulse-ը կանգ է առնում |
| 13:12–16:06 | Echo | Մեկ ցածր նոտա + մոտիվի հեռավոր արձագանք (reverb-ի մեջ), VO2-ի տակ |
| 16:06–20:00 | Stillness | Գրեթե լռություն, ցածր pad VO3-ի տակ |
| 20:00–21:12 | Resolution | Major add9 ակորդ + brand sound (շերտ 9), մաքուր ավարտ |
| 21:12–22:00 | Tail | Բնական decay մինչև լռություն (loop-ի համար մաքուր) |

**Աղբյուրի տարբերակներ**
1. **Կոմպոզիտոր** (լավագույնը)՝ այս brief-ով և picture lock-ով։ Դուդուկի կենդանի ձայնագրությունը բարձրացնում է վավերականությունը։
2. **Eleven Music** (ElevenLabs)՝ instrumental cue prompt-ով, ապա խմբագրում picture-ին։ Կոմերցիոն լիցենզիայի պայմանները **ստուգել ձեր plan-ում** (չենք ստուգել)։
3. **Լիցենզավորված գրադարան**՝ ընտրել cue ըստ վերևի կառուցվածքի և խմբագրել։

**Eleven Music prompt (optional)**
```
A 22-second original cinematic instrumental cue for a premium commercial, 80 BPM, warm low minor key. Opens with near silence and a soft rising breath of air, then a gentle downbeat with a warm low string pad. A breathy, legato, double-reed woodwind melody in the spirit of the Armenian duduk plays a simple original three-to-five-note motif, answered by soft felt piano. A restrained build with a light pizzicato pulse reaches an elegant, understated peak, then the music suddenly filters down and fades to a single low sustained note. It ends with a warm, open major add9 chord resolving into clean silence. No drums, no choir, no bells, no vocals, no trailer hits.
```
