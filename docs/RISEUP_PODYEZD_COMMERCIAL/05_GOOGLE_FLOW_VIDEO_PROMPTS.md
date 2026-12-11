# 05 — GOOGLE FLOW VIDEO PROMPTS
## RISEUP — «Մուտքը» · Platform research + 11 video prompt + Hook A/B/C

Այս ֆայլը փաթեթի ամենակարևոր մասն է։ Բաժին 1-ը բաժանում է **հաստատվածը** (պաշտոնական աղբյուրներ, կարդացված 2026-12-11) **չհաստատվածից** և **մեր առաջարկներից**։ Բաժին 4–14-ը պարունակում են պատրաստի prompt-ներ յուրաքանչյուր կադրի համար՝ A–H կառուցվածքով։

---

## 1. Google Flow — ներկայիս հնարավորություններ (2026-12-11)

### 1.1 Հաստատված (պաշտոնական Google աղբյուրներ)

| # | Փաստ | Աղբյուր |
|---|---|---|
| C1 | Flow-ում որպես վիդեո մոդել նշված են միայն **Omni Flash 1.2** և **Veo 3.1 Lite**։ Veo 3.1 Fast / Quality-ն help էջերում չկան | [Flow Help: models & supported features](https://support.google.com/flow/answer/16352836) |
| C2 | Omni Flash 1.2. Text to Video, **Frames to Video**, Ingredients/References to Video, Video to Video editing, «Both aspect ratios» | Նույնը |
| C3 | Omni Flash 1.2-ի երկարությունը՝ **3–10 վրկ** առանց բաժանորդագրության, **3–15 վրկ** Google AI Plus / Pro / Ultra-ով | Նույնը |
| C4 | Omni-ի Frames to Video-ն «currently only available at Google Flow on web» | Նույնը |
| C5 | **Omni 360p**՝ գեներացիա/edit 360p-ով, 720p-ի credit-ի **մեկ երրորդով** | Նույնը |
| C6 | Բաժանորդների համար՝ **Upscale Omni 360p videos** մինչև 1080p (Ultra-ի համար՝ 4K) | Նույնը |
| C7 | Omni Extend՝ 3–10 վրկ, միայն web, միայն բաժանորդներին. extended clip-երի վրա insert/remove/camera edit չի կիրառվում | [Flow Help: models](https://support.google.com/flow/answer/16352836), [Flow Help: edit videos & build scenes](https://support.google.com/flow/answer/16935718) |
| C8 | **Veo 3.1 Lite**՝ «standard 720p», Text to Video և Frames to Video (**First** և **First and last**)՝ 4 / 6 / 8 վրկ, Ingredients՝ միայն 8 վրկ. Video-to-Video և Extend չկան | [Flow Help: models](https://support.google.com/flow/answer/16352836) |
| C9 | Edit (Omni, որոշ երկրներում)՝ upload ≤ 60 վրկ / 1 GB (.mov, .mp4, .avi, .wmv), 10 վրկ segment (բաժանորդներին՝ 15), մինչև 3 conversational turn. edit-ը արժե նույն credit/վրկ, ինչ գեներացիան | [Flow Help: edit videos](https://support.google.com/flow/answer/16935718) |
| C10 | Voice reference-ները՝ միայն ingredients գեներացիաներում. որոշ Omni ֆունկցիաներ տարածաշրջանային սահմանափակում ունեն | [Flow Help: models](https://support.google.com/flow/answer/16352836) |
| C11 | Scenebuilder՝ դասավորել, վերադասավորել, trim, preview, download | [Flow Help: edit videos](https://support.google.com/flow/answer/16935718) |
| C12 | Պատկեր՝ **Nano Banana 3** (native 1K/2K, մինչև 14 reference image). Nano Banana Pro-ն retire է լինում **2026-12-22**-ին (միայն Ultra) | [Flow Help: models](https://support.google.com/flow/answer/16352836), [Flow Help: create videos](https://support.google.com/flow/answer/16353334) |
| C13 | Omni API (`gemini-omni-1.2-flash`)՝ aspect ratio **"9:16"** կամ "16:9", 360p / **720p (default)**, 1080p/4K-ը upscale է. 3–15 վրկ. **first+last frame interpolation՝ 3–10 վրկ**. մինչև 6 reference image. **negative prompt չի աջակցվում**. տեսախցիկը կառավարվում է միայն prompt-ի տեքստով. լռելյայն գեներացնում է ձայն. ոչ անգլերեն լեզուները «have not been evaluated» | [Google AI Studio: Omni docs](https://aistudio.google.com/docs/omni) |
| C14 | Veo 3.1 Ingredients թարմացում (2026 հունվար)՝ native ուղղահայաց 9:16 | [Google Blog: Veo 3.1 Ingredients to Video](https://blog.google/innovation-and-ai/technology/ai/veo-3-1-ingredients-to-video/) |
| C15 | Omni 1.1 Flash-ը ավելացրեց 360p draft, scene extension, start/end frame, video references | [Google Blog: Gemini Omni 1.1 Flash](https://blog.google/innovation-and-ai/technology/developers-tools/build-with-gemini-omni-1-1-flash/) |

Լրացուցիչ (ոչ Google)՝ Omni 1.2 Flash-ը հայտարարվել է 2026-11-05-ին, clip-երի երկարությունը՝ մինչև 15 վրկ ([Android Authority](https://www.androidauthority.com/google-gemini-omni-1-2-flash-announced-3732209/))։ Երկրորդային բլոգների համաձայն՝ Veo 3.1 Fast/Quality-ն Flow-ից հեռացվել են 2026-12-05-ին (պաշտոնական էջում սա ուղղակի նշված չէ, բայց C1-ը համընկնում է)։

### 1.2 Չհաստատված կամ պաշտոնապես չնշված (ստուգել UI-ում Phase 3-ում)

| # | Հարց | Ինչ գիտենք | Ինչպես ստուգել |
|---|---|---|---|
| U1 | Flow-ի «Both aspect ratios»-ը արդյոք 9:16 + 16:9 է | API-ում 9:16 հաստատված է (C13), Veo 3.1-ում՝ (C14). Flow էջը անվանումները չի տալիս | Prompt box-ի settings |
| U2 | Omni-ի Frames to Video-ն Flow-ում արդյոք աջակցում է **first + last** | Flow էջը նշում է «Frames to Video» և start/end frames-ը web-only. API-ն աջակցում է first+last (C13) | Frames to Video-ում երկու slot կա՞ |
| U3 | Omni-ի ստանդարտ resolution-ը Flow-ում | Flow էջը չի նշում. API default-ը 720p է | Download-ից հետո `ffprobe` |
| U4 | 720p Omni clip-երի upscale-ը Flow-ում | Flow-ը բացահայտ նշում է միայն «Upscale Omni 360p videos» | Ընտրված clip-ի մենյուում Upscale կա՞ |
| U5 | Frame rate | Flow էջերում չկա | `ffprobe` |
| U6 | Omni-ի ingredients-ի քանակը Flow-ում | Flow-ը չի նշում. API՝ մինչև 6 image | UI |
| U7 | Native audio-ն անջատելու ընտրանք | Չկա տվյալ | UI. ամեն դեպքում mute ենք անում մոնտաժում |
| U8 | Flow-ի և edit ֆունկցիաների հասանելիությունը Հայաստանից | Edit-ը «certain countries» | Account-ում |
| U9 | Credit-ի ճշգրիտ գները | Flow-ը ուղարկում է prompt box-ի settings-ին ([Flow Help](https://support.google.com/flow/answer/16526234), չի կարդացվել) | Prompt box |

### 1.3 Մեր առաջարկները (recommendations)

1. **Հիմնական մոդել՝ Omni Flash 1.2**, Frames to Video (first կամ first+last)։ Ամենաբարձր որակը և consistency-ն ըստ Google-ի նկարագրության։
2. **Draft-ը 360p-ով.** Prompt-ը և frame-երը ստուգել 360p-ով (⅓ credit)։ **Զգուշացում.** 720p-ով վերագեներացումը **նույն take-ը չի լինի**։ Դա նոր գեներացիա է։ Ուստի ընտրել երկու ճանապարհից մեկը.
   - **Ճանապարհ A (խորհուրդ է տրվում բաժանորդների համար).** Լավագույն 360p take-ը → Flow upscale 1080p (C6)։ Take-ը պահպանվում է։
   - **Ճանապարհ B.** 360p-ով հաստատել prompt-ը → 720p-ով գեներացնել 2 final take → ընտրել։
   - **Phase 3-ում V01-ի վրա անել մեկ համեմատություն** (A ընդդեմ B) և ընտրել ամբողջ ֆիլմի համար։
3. **Veo 3.1 Lite**՝ fallback, եթե Omni-ն ձախողում է դռան ֆիզիկան, և էժան տարբերակ 18-կադրանոց insert-ների համար։
4. **Text to Video-ն չի օգտագործվում.** Բոլոր կադրերը reference-ից են։
5. **Video to Video-ն** միայն ուղղման համար (օր.՝ լավ take-ում ավելորդ օբյեկտ հեռացնել), եթե հասանելի է ձեր երկրում։ Պլանը դրանից կախված չէ։
6. **Extend-ը չի օգտագործվում.** Մեր կադրերը կարճ են։
7. **Flow-ի ձայնը mute.** Prompt-ներում կա կարճ `AUDIO:` տող, որպեսզի native ձայնը չխանգարի preview-ին, բայց վերջնական ձայնը ամբողջովին առանձին է։

### 1.4 Իրական սահմանափակումներ և ռիսկեր

| Ռիսկ | Հետևանք | Մեր լուծումը |
|---|---|---|
| Negative prompt չկա (C13) | «no text» կարող է չաշխատել կամ հակառակը՝ հրավիրել | Դրական ձևակերպումներ («all surfaces are plain and unmarked»), տեքստը մաքրվում է post-ում |
| Տեսախցիկը միայն prompt-ով (C13) | Շարժման ճշգրտության պակաս | Դռան կադրերում locked-off + digital push post-ում |
| Ոչ անգլերեն լեզուները չգնահատված (C13) | Հայերեն տեքստը մոդելի մեջ անվստահելի | Ամբողջ տեքստը post-ում (մեր կանոնը) |
| Frames to Video՝ միայն web (C4) | Mobile-ով չի աշխատի | Desktop browser |
| 720p-ի upscale-ը Flow-ում պարզ չէ (U4) | 1080p master-ի համար պետք կլինի այլ upscaler | Ճանապարհ A կամ post upscale, տես 08 |
| Frame rate-ը անհայտ (U5) | Judder 24fps timeline-ում | Conform ըստ 08, բաժին 3 |
| Edit-ը տարածաշրջանային (C9) | V2V ուղղումները կարող են անհասանելի լինել | Ուղղումները post-ում (paint-out, crop) |

---

## 2. Workflow-ի ընտրություն ըստ կադրի

| Սկզբունք | Երբ | Մեր կադրերը |
|---|---|---|
| **A. Text-to-Video** | Միայն եթե continuity չի պահանջվում | **Չի օգտագործվում** |
| **B. Image-to-Video (first frame) / Ingredients** | Միջավայրը, նյութերը, ոճը պահելու համար, երբ վերջնակետը կարևոր չէ | V04, V05, V06, V07, V08, V09, V10 |
| **C. First frame + Last frame** | Երբ անցումը կամ դռան բացվելը պահանջում է ճշգրիտ վերջնակետեր | **V01, V02, V03, V11** |
| **D. Video-to-Video** | Միայն իրական edit խնդրի դեպքում | Միայն ուղղումների համար (optional) |

**Ինչպես օգտագործել reference-ը Frames to Video-ում.**
- First frame-ը **ֆիքսում է** կադրի սկիզբը։ Prompt-ը չպետք է վերանկարագրի այն, ինչ արդեն երևում է։ Այն պետք է նկարագրի **շարժումը, ֆիզիկան և այն, ինչ պետք է անփոփոխ մնա**։
- Last frame-ը ասում է, թե **ուր** պետք է հասնի։ First և last frame-երը պետք է ունենան նույն լույսը, grade-ը և (locked-off կադրերում) նույն framing-ը։ Այլապես մոդելը «կհորինի» անցումը։
- Reference-ը **չի երաշխավորում** յուրաքանչյուր դետալի պահպանումը։ Միջին կադրերում հնարավոր են drift-եր (բռնակի դիրք, ներկի բծեր), ուստի QC-ն արվում է կադր առ կադր (G բաժինները)։

---

## 3. Ընդհանուր կարգավորումներ և prompt-ի կանոններ

### 3.1 Գեներացիայի settings (բոլոր կադրերի համար)

| Կարգավորում | Արժեք | Կարգավիճակ |
|---|---|---|
| Interface | Google Flow web (desktop browser) | C4-ի պատճառով |
| Aspect ratio | 9:16 | U1. ստուգել |
| Draft | Omni 360p | C5 |
| Final | Ճանապարհ A (360p → upscale 1080p) կամ B (720p) | 1.3-ի համաձայն |
| Outputs / prompt | 2 (V01, V02, V06-ի համար՝ 2–4) | Առաջարկ |
| Seed | Եթե UI-ն ցույց է տալիս, գրանցել log-ում | Առաջարկ |
| Audio | Mute մոնտաժում | Առաջարկ |

### 3.2 Prompt-ի կառուցվածք

`CINEMATOGRAPHY + SUBJECT + ACTION + CONTEXT + LIGHTING + STYLE + MOTION + REALISM CONSTRAINTS (+ AUDIO)`

- Main prompt-ը (D) պարունակում է բոլոր բլոկները, պիտակներով։ Պիտակները կարելի է պահել. մոդելը դրանք կարդում է որպես կառուցվածք։
- Motion-only alternative-ը (E) օգտագործվում է, երբ first frame-ը արդեն ամեն ինչ ցույց է տալիս, և երկար prompt-ը մոդելին ստիպում է «վերանկարել» կադրը։
- **Երբեք** չավելացնել «8K, masterpiece, ultra-realistic»։
- Բացասական ձևակերպումներ չօգտագործել, որովհետև negative prompt չկա։ Ասել, թե **ինչ պետք է լինի** («the air is still and clear»), ոչ թե ինչ չպետք է լինի։

### 3.3 Ժամանակագրություն և օգտագործվող հատված

| Video | Գեներացիայի երկարություն | Օգտագործվում է | Ինչու ավելի երկար |
|---|---|---|---|
| V01 | 5 վրկ | 2.5 վրկ (60 կադր) | Դռան բնական, ծանր ռիթմ, ընտրության տեղ |
| V02 | 6 վրկ | 3.0 + 1.0 վրկ (S02 + S06A) | Մաքուր հաստատուն արագությամբ հատված |
| V03 | 3–4 վրկ | 0.75 վրկ | Ժալյուզու ամենաարագ մասը |
| V04 | 5 վրկ | 1.75 վրկ | Գոլորշու լավագույն պահը |
| V05 | 4 վրկ | 0.75 վրկ | Դռան բացման սկիզբը |
| V06 | 5 վրկ | 1.75 վրկ | Light sweep-ի գագաթը |
| V07–V10 | 4 վրկ | 0.75 վրկ յուրաքանչյուրը | Ամենամաքուր 18 կադրը |
| V11 | 5 վրկ | 2.5 վրկ | Դռան փակման վերջին փուլը |

---

## 4. V01 — S01 THE HOOK: կանաչ դուռը բացվում է ★ ԱՄԵՆԱԿԱՐԵՎՈՐ

### A. Shot information
| | |
|---|---|
| Shot | S01 |
| Timecode | 00:00 → 02:12 |
| Target duration | 2.5 վրկ (60 կադր). գեներացիա՝ 5 վրկ |
| Narrative purpose | Ծանոթ, սովորական մուտք, որից անսովոր լույս է գալիս |
| Emotional purpose | Հետաքրքրություն. «Ի՞նչ կա այս դռան հետևում» |
| Required final appearance | Կադր 1-ից շարժում կա. 02:00-ին դուռը ~45° բաց է, լույսը ձյան վրա լայնանում է. ոչ մի տեքստ |

### B. Reference assets
| | |
|---|---|
| Start frame | `REF_01_EXT_DOOR_AJAR_APPROVED` (պարտադիր) |
| End frame | `REF_02_EXT_DOOR_OPEN_APPROVED` (պարտադիր) |
| Ingredients | Չկան |
| Մեթոդ | **Frames to Video, first + last** |

### C. Generation settings
| Կարգավորում | Արժեք | Կարգավիճակ |
|---|---|---|
| Model | Omni Flash 1.2 | Հաստատված (C1) |
| Fallback | Veo 3.1 Lite, First and last, 6 վրկ | Հաստատված (C8) |
| Aspect ratio | 9:16 | U1 |
| Length | 5 վրկ | Հաստատված միջակայքում (C3), first+last ≤ 10 վրկ (C13) |
| Resolution | Draft 360p → final ըստ 1.3 | C5 / C6 |
| Variations | 4 draft, 2 final | Առաջարկ |
| Տեսախցիկ | Locked-off գեներացիա, digital push-in 100% → 108% post-ում | Առաջարկ (դռան կայունության համար) |

### D. Main video prompt
```
CINEMATOGRAPHY: A locked-off shot on a tripod, 35mm lens, eye level, premium 24fps commercial cinematography. The camera stays perfectly still for the entire shot.

SUBJECT: The weathered dark bottle green steel entrance door of an old Yerevan apartment building at night, set in a rose-grey tuff stone wall under a snowy concrete canopy. The door is already open inward by a few centimeters, and warm golden light glows through the narrow gap along its right edge.

ACTION: From the very first frame, the door swings slowly and smoothly inward, away from the camera, rotating on its left hinges as one rigid flat steel panel, until it stands open about 70 degrees. The movement begins gently, continues at an even, heavy pace and settles softly at the end, like a heavy door pushed once from inside. The handle moves only together with the door.

CONTEXT: A quiet winter night. Two snow-covered concrete steps, a small brushed-steel intercom plate on the wall to the right, an empty street.

LIGHTING: As the gap widens, warm 3000K golden light pours out of the doorway, spreading across the snowy steps as a widening trapezoid and lighting a thin haze in front of the entrance. The doorway shows only luminous warm light and haze. The rest of the scene keeps its cold blue-grey night ambience and the dim orange sodium rim from the upper left.

STYLE: Photorealistic premium hotel-campaign look, restrained contrast, desaturated cool shadows that keep detail, soft highlight roll-off, fine 35mm film grain.

MOTION: Only the door, the spreading light and the haze move. The air is still and clear.

REALISM CONSTRAINTS: The door keeps its exact size, thickness, paint, wear and rectangular shape at every moment. The door frame, the stone wall, the canopy, the steps and the intercom stay fixed and unchanged. The light always comes from inside the doorway. All surfaces are plain and unmarked.

AUDIO: Quiet winter night ambience and the low creak of a heavy steel door; no music, no voices.
```

### E. Motion-only alternative
```
The camera stays perfectly still. The door swings slowly inward on its left hinges, from a few centimeters ajar to about 70 degrees open, as one rigid steel panel, starting in the first frame and moving at an even, heavy pace. Warm golden light widens across the snowy steps and the thin haze. Everything else stays perfectly still and unchanged.
```

### F. Optional variation (միայն եթե locked-off + digital push-ը «հարթ» է թվում)
Native dolly-in, **միայն first frame** (`REF_01`), առանց last frame-ի.
```
CINEMATOGRAPHY: A very slow, steady dolly-in on a 35mm lens at eye level, about 30 centimeters over the whole shot, constant speed, level horizon, vertical lines stay vertical.
ACTION: From the first frame, the dark bottle green steel door swings slowly inward on its left hinges, away from the camera, as one rigid panel, opening to about 45 degrees. Warm golden 3000K light spreads across the snowy steps and lights the thin haze.
REALISM CONSTRAINTS: The door, its frame, the tuff stone wall, the canopy, the steps and the intercom keep their exact shape and position; only the door rotates. The doorway shows only luminous warm light. The air is still and clear. All surfaces are plain and unmarked.
AUDIO: Winter night ambience, a heavy door creak; no music, no voices.
```

### G. Quality control
Դիտել 100%-ով և կադր առ կադր (`←/→`).
1. **Կադր 1–6.** Շարժումը սկսվել է (ճեղքը լայնանում է)։
2. **Դռան երկրաչափություն.** Վերին և ստորին եզրերը ուղիղ են, անկյունները ուղիղ են (perspective-ի կրճատումը նորմալ է, թեքվելը՝ ոչ)։
3. **Ծխնիների կողմը.** Ձախ եզրը մնում է շրջանակին ամրացված, դուռը չի «սահում»։
4. **Բռնակը.** Աջ կողմում է և շարժվում է դռան հետ։
5. **Շրջանակ, պատ, intercom, ծածկ.** Պիքսել առ պիքսել ստատիկ են (ստուգել 0 և 120 կադրերի difference-ով)։
6. **Լույս.** Աճում է բացվածքին համամասնորեն, ձյան վրա ձևը համապատասխանում է բացվածքին, ոչ մի flicker։
7. **Բացվածքի ներսում** ոչ մի աստիճան, պատ կամ օբյեկտ, միայն լույս։
8. **Տեքստ.** Intercom-ի վրա ոչ մի թիվ/տառ։
9. **Գույն.** Համապատասխանում է REF_01-ին (սառը դուրս, տաք լույս)։
10. **Pass, եթե** 0–60 կադրերի հատվածը համապատասխանում է բոլոր 9 կետերին։

### H. Common failure modes
| Խնդիր | Պատճառ | Ուղղում |
|---|---|---|
| Դուռը ծռվում/«հալվում» է պտույտի մեջտեղում | Մեծ անկյուն քիչ ժամանակում | Ստեղծել REF_02b՝ 45° բաց, և օգտագործել որպես last frame. երկարությունը 4 վրկ. կամ փորձել Veo 3.1 Lite First and last |
| Դուռը բացվում է դեպի տեսախցիկը | Ուղղությունը անորոշ է | Ուժեղացնել «inward, into the building, away from the camera». ստուգել, որ REF_02-ում դուռը հստակ ներս է |
| Դուռը շարժվում է միայն վերջում, հետո «թռնում» է | Interpolation-ը կենտրոնացրել է շարժումը | E prompt-ը «starting in the first frame, at an even pace». post-ում time remap |
| Բացվածքում աստիճանավանդակ կամ սենյակ է | Մոդելը «հորինում» է ներսը | «The doorway shows only luminous warm light and haze». post-ում բացվածքի luma lift |
| Տեսախցիկը drift է անում | «Locked-off»-ը թույլ է | Post stabilization (կադրը ստատիկ է, հեշտ է) |
| Ձյուն է հայտնվել օդում | Մոդելը ավելացրել է | Եթե հավասարաչափ և դանդաղ է՝ պահել, բայց V11-ը պետք է նույնը լինի. այլապես վերագեներացնել |
| Intercom-ի վրա թվեր | Մոդելի սովորություն | Post paint-out (ստատիկ կադր, մեկ patch) |
| Լույսի flicker | Interpolation | Post deflicker |

---

## 5. V02 — S02 FIRST REVEAL: հինգաստղանի լոբբի

### A. Shot information
| | |
|---|---|
| Shot | S02 (+ S06A՝ reverse) |
| Timecode | 02:12 → 05:12 |
| Target duration | 3.0 վրկ (72 կադր) + 1.0 վրկ reverse S06A-ի համար. գեներացիա՝ 6 վրկ |
| Narrative purpose | Ապացույց, որ սովորական դռան հետևում աշխարհ է |
| Emotional purpose | Զարմանք, մասշտաբ, ջերմություն |
| Required final appearance | Սկզբում կանաչ դռան եզրը ձախում, հետո դուրս է գալիս կադրից. լոբբին բացվում է սահուն forward dolly-ով |

### B. Reference assets
| | |
|---|---|
| Start frame | `REF_04_INT_LOBBY_THRESHOLD_APPROVED` |
| End frame | `REF_05_INT_LOBBY_WIDE_APPROVED` |
| Մեթոդ | **Frames to Video, first + last** |

### C. Generation settings
| Կարգավորում | Արժեք |
|---|---|
| Model | Omni Flash 1.2 (fallback՝ Veo 3.1 Lite, First and last, 6 վրկ) |
| Aspect / Length | 9:16 / 6 վրկ |
| Resolution | Draft 360p → final ըստ 1.3 |
| Variations | 3 draft, 2 final |

### D. Main video prompt
```
CINEMATOGRAPHY: A smooth forward dolly shot on a 35mm lens, 1.5 meters high, straight along the central axis of the lobby, constant speed, level horizon, vertical lines stay vertical, premium 24fps commercial cinematography.

SUBJECT: An empty contemporary five-star hotel lobby at night during the New Year season.

ACTION: The camera starts exactly in the open entrance doorway, with the edge of the open dark bottle green steel door in the left foreground, and glides straight forward about 3 meters into the lobby. The door edge slides out of the left side of the frame as the lobby opens up around the camera. The warm micro-lights of the fir tree twinkle very gently.

CONTEXT: A symmetrical double-height lobby with a coffered ceiling, a single large tiered crystal chandelier on the central axis, a tall decorated fir tree on the right, square stone columns with brass bases, emerald-green velvet armchairs on the left, a walnut and brass reception desk in front of a glowing onyx wall at the far end, a polished warm-white marble floor.

LIGHTING: Warm 2700-3000K light from the chandelier, the ceiling coves, the onyx wall and the tree. The reflections in the marble floor shift naturally with the camera's movement. A very light haze softens the chandelier's glow.

STYLE: Photorealistic, restrained modern classical luxury, ivory whites, brushed-metal gold, deep detailed shadows, soft highlight roll-off, fine 35mm film grain.

MOTION: Only the camera moves. The columns pass with correct parallax; the chandelier and the tree stay in place.

REALISM CONSTRAINTS: The architecture stays identical throughout: the same ceiling height, the same number and spacing of columns, one chandelier, one tree. Reflections always match the objects above them. The lobby is empty. All surfaces are plain and unmarked.

AUDIO: The soft, quiet room tone of a large stone lobby; no music, no voices.
```

### E. Motion-only alternative
```
The camera glides straight forward about 3 meters along the central axis at a constant, smooth speed, level and steady. The edge of the green door slides out of the left side of the frame. The columns pass with natural parallax and the reflections in the marble shift accordingly. The tree lights twinkle gently. Nothing else moves; the architecture stays exactly the same.
```

### F. Optional variation
Եթե first+last-ը տալիս է «morphing» (REF_04-ի և REF_05-ի միջև երկրաչափական անհամապատասխանություն). **միայն first frame** (`REF_04`) և E prompt-ը։ Մոդելն ինքը կշարունակի տարածությունը։ Կորցնում ենք վերջնակետի վերահսկողությունը, բայց ստանում ենք ավելի բնական parallax։

### G. Quality control
1. Սյուների քանակը և քայլը նույնն են սկզբում և վերջում։
2. Ջահը մեկն է, չի «բազմանում», չի փոխում ձևը։
3. Տոնածառը մնում է աջում, նույն չափի և զարդերով։
4. Հատակի արտացոլանքները շարժվում են օբյեկտների հետ։
5. Կանաչ դռան եզրը դուրս է գալիս ձախից, չի «լուծվում»։
6. Արագությունը հաստատուն է 0.5–3.5 վրկ հատվածում (S02-ի համար) և 4.5–6 վրկ հատվածում (S06A reverse-ի համար)։
7. Ոչ մի մարդ, ցուցանակ, տեքստ։
8. Grade-ը համապատասխանում է REF_05-ին։

### H. Common failure modes
| Խնդիր | Ուղղում |
|---|---|
| Ճարտարապետությունը «morph» է անում միջին կադրերում | REF_04-ը չի համապատասխանում REF_05-ին. վերագեներացնել REF_04-ը ավելի խիստ edit-ով կամ անցնել F տարբերակին |
| Ջահերը կրկնապատկվում են | Ավելացնել «exactly one chandelier». ընտրել այլ take |
| Տեսախցիկը արագանում/դանդաղում է | Օգտագործել միայն հաստատուն հատվածը, post-ում speed ramp-ով հավասարեցնել |
| Ոսկին գերհագեցած է | Grade-ում (Hue vs Sat), ոչ թե վերագեներացում |
| Մարդիկ են հայտնվում հեռվում | Post paint-out (եթե փոքր են) կամ վերագեներացում |

---

## 6. V03 — S03A: հին ժալյուզին բարձրանում է

### A. Shot information
| | |
|---|---|
| Shot | S03A · 05:12 → 06:06 · 18 կադր (գեներացիա՝ 3–4 վրկ) |
| Narrative purpose | «Եվս մեկ սովորական մուտք» |
| Emotional purpose | Ռիթմի արագացում, սպասում |
| Required final appearance | Ժալյուզին բարձրանում է, լույսը լցնում է բացվածքը |

### B. Reference assets
Start՝ `REF_06_EXT_SHUTTER_LOW_APPROVED`, End՝ `REF_07_EXT_SHUTTER_OPEN_APPROVED`. **Frames to Video, first + last.**

### C. Generation settings
Omni Flash 1.2 (կամ Veo 3.1 Lite, First and last, 4 վրկ) · 9:16 · 3–4 վրկ · draft 360p · 2 variation.

### D. Main video prompt
```
CINEMATOGRAPHY: A locked-off shot on a tripod, 35mm lens, 1.3 meters high, premium 24fps commercial cinematography. The camera stays perfectly still.

SUBJECT: A worn grey corrugated steel roller shutter of an old ground-floor shop in a rose-grey tuff stone wall at night in winter.

ACTION: The shutter rolls straight up into its steel box at a steady, mechanical speed, its slats moving together as one rigid curtain, rising from about 30 percent open to about 90 percent open.

CONTEXT: A snowy pavement in front of the shop, a quiet empty street.

LIGHTING: Warm golden 3000K light floods out from under the rising shutter, the band of light on the snow growing taller and brighter until the opening is filled with luminous warm haze. The surroundings keep their cold blue-grey night ambience and the dim orange sodium rim from the upper left.

STYLE: Photorealistic, restrained contrast, fine 35mm film grain.

MOTION: Only the shutter, the light and the haze move. The air is still and clear.

REALISM CONSTRAINTS: The slats stay parallel and evenly spaced, the steel box and the wall stay fixed, the opening shows only warm light. All surfaces are plain and unmarked.

AUDIO: The muffled metallic rattle of a rolling shutter and a light winter wind; no music, no voices.
```

### E. Motion-only alternative
```
The camera stays perfectly still. The grey roller shutter rolls straight up at a steady mechanical speed, its slats moving together as one rigid curtain, and warm golden light floods out beneath it until the opening is filled with glowing haze. Everything else stays still and unchanged.
```

### F. Optional variation
Չկա (կադրը 18 կադր է. բարդացնելը արժեք չի ավելացնում)։

### G. Quality control
Շերտերը զուգահեռ են, ժալյուզին չի «ծալվում» ալիքաձև, լույսը բարձրանում է ժալյուզու հետ, պատը ստատիկ է, ոչ մի գրաֆիտի կամ տեքստ։

### H. Common failure modes
| Խնդիր | Ուղղում |
|---|---|
| Ժալյուզին ալիքվում է ինչպես կտոր | «rigid steel slats», կարճացնել 3 վրկ |
| Ներսում խանութ է երևում | Ընդունելի է, եթե շատ մութ/լուսավոր է. այլապես post luma lift |
| Ժալյուզին իջնում է | Ստուգել first/last-ի հերթականությունը |

---

## 7. V04 — S03B: ռեստորանի տոնական սեղան

### A. Shot information
| | |
|---|---|
| Shot | S03B · 06:06 → 08:00 · 42 կադր (գեներացիա՝ 5 վրկ) |
| Narrative purpose | Երկրորդ աշխարհ՝ համ, ջերմություն, հյուրընկալություն |
| Emotional purpose | Ախորժակ, ջերմություն, հիացմունք |
| Required final appearance | Սահուն lateral slide, գոլորշի, կենդանի մոմեր |

### B. Reference assets
Start՝ `REF_08_INT_RESTAURANT_TABLE_APPROVED`. End frame՝ չկա. **Frames to Video, first frame.**

### C. Generation settings
Omni Flash 1.2 · 9:16 · 5 վրկ · draft 360p · 2–3 variation.

### D. Main video prompt
```
CINEMATOGRAPHY: A slow lateral slide from left to right, parallel to the table, on a 50mm lens at a seated eye level of 1.2 meters, about 20 centimeters over the whole shot, constant speed, shallow depth of field, premium 24fps restaurant-campaign cinematography.

SUBJECT: A festive fine-dining table set for the New Year: a plated dish of slow-roasted lamb with a glossy pomegranate glaze, crystal glasses of deep red wine, tall candles in brass holders, whole and halved pomegranates, fir sprigs, heavy white linen.

ACTION: A thin, delicate wisp of steam rises from the plated dish and curls slowly upward through the candlelight. The candle flames flicker softly. The wine stays calm in the glasses.

CONTEXT: An intimate dining room with dark walnut paneling, a rose tuff stone arch and brass sconces, softly out of focus behind the table.

LIGHTING: Candlelight at 2700K is the main source, with small flame reflections sliding across the crystal and silver as the camera moves; warm 3000K fill from the sconces; deep warm shadows that keep detail.

STYLE: Photorealistic food and materials, restrained saturation, soft highlight roll-off, fine 35mm film grain.

MOTION: One slow lateral camera movement; the background bokeh shifts with natural parallax. Only the steam and the flames move in the scene.

REALISM CONSTRAINTS: Every object stays in place and keeps its shape; the glasses remain round and transparent; the food looks real and freshly served; the room is empty of people, with no hands in frame. All surfaces are plain and unmarked.

AUDIO: The quiet ambience of an empty restaurant, a soft crackle of candles; no music, no voices.
```

### E. Motion-only alternative
```
The camera slides slowly from left to right, parallel to the table, at a constant speed. A thin wisp of steam rises and curls from the plated dish through the candlelight; the candle flames flicker softly; reflections glide across the crystal. Everything else stays still and unchanged.
```

### F. Optional variation
Locked-off + steam-only (եթե lateral slide-ը աղավաղում է բաժակները)։ Shift-ը ավելացվում է post-ում 2.5D parallax-ով (foreground/background բաժանում)։

### G. Quality control
Գոլորշին բարակ է և բնական (ոչ թե ծուխ). բաժակները կլոր են, չեն «լողում». սփռոցի ծալքերը ստատիկ են. ոչ մի ձեռք, մարդ. bokeh-ը կլոր է. ուտելիքը ախորժելի է, չի փոխում ձևը։

### H. Common failure modes
| Խնդիր | Ուղղում |
|---|---|
| Գոլորշին դառնում է ծուխ/մառախուղ | «thin, delicate wisp», կամ գոլորշին post-ում (stock steam element, screen blend) |
| Մարդ կամ ձեռք է հայտնվում | Վերագեներացնել. E prompt |
| Բաժակների ձևը փոխվում է | F տարբերակ |
| Մոմերը «պայթում» են | «flicker softly». ընտրել այլ take |

---

## 8. V05 — S04A: բակի հին փայտե դուռը

### A. Shot information
| | |
|---|---|
| Shot | S04A · 08:00 → 08:18 · 18 կադր (գեներացիա՝ 4 վրկ) |
| Narrative purpose | Երրորդ «սովորական» մուտք |
| Emotional purpose | Ռիթմ, ակնկալիք |
| Required final appearance | Դուռը բացվում է, բացվածքը պայծառ է (portal key-ի համար) |

### B. Reference assets
Start՝ `REF_09_EXT_COURTYARD_DOOR_APPROVED`. **Frames to Video, first frame.** Optional end frame՝ REF_09-ի edit «door open 60°», եթե դուռը դեֆորմացվում է։

### C. Generation settings
Omni Flash 1.2 կամ **Veo 3.1 Lite** (4 վրկ, ավելի էժան) · 9:16 · 2 variation.

### D. Main video prompt
```
CINEMATOGRAPHY: A very slow dolly-in on a 35mm lens at eye level, about 15 centimeters over the whole shot, constant speed, level horizon, premium 24fps commercial cinematography.

SUBJECT: An old wooden door with faded grey-blue paint in a narrow tuff stone courtyard at night in winter, thin lines of warm light glowing around its edges.

ACTION: From the first second, the door swings smoothly inward on its left hinges, away from the camera, as one rigid wooden panel, opening to about 60 degrees. The doorway fills with bright, warm golden light and soft glowing haze.

CONTEXT: Rough rose-grey tuff walls on both sides, worn stone steps with fresh snow.

LIGHTING: Cold blue-grey night ambience with a dim orange sodium rim from the upper left; warm 3000K light pours out of the doorway across the snowy steps.

STYLE: Photorealistic, restrained contrast, fine 35mm film grain.

MOTION: One slow camera push; the door, the light and the haze are the only moving elements. The air is still and clear.

REALISM CONSTRAINTS: The door keeps its exact shape, size and paint; the stone frame and walls stay fixed; the doorway shows only luminous warm light. All surfaces are plain and unmarked.

AUDIO: A short creak of an old wooden door and a light winter wind; no music, no voices.
```

### E. Motion-only alternative
```
The camera pushes in very slowly. The old wooden door swings smoothly inward on its left hinges as one rigid panel, and the doorway fills with bright warm golden light and haze that spills across the snowy steps. Everything else stays still and unchanged.
```

### F. Optional variation
Չկա։

### G. Quality control
Դուռը կոշտ է, ծխնիները ձախում, բացվածքը պայծառ և միատարր (portal key-ը պահանջում է, որ բացվածքի luma-ն > 85% լինի), պատերը ստատիկ են։

### H. Common failure modes
| Խնդիր | Ուղղում |
|---|---|
| Բացվածքում ինտերիեր է | Portal key-ը կփոխարինի, եթե պայծառ է. այլապես post luma lift |
| Դուռը դեֆորմացվում է | Ավելացնել end frame (REF_09-ի edit 60°) |

---

## 9. V06 — S04B: ոսկե մատանի նռնաքարով

### A. Shot information
| | |
|---|---|
| Shot | S04B · 08:18 → 10:12 · 42 կադր (գեներացիա՝ 5 վրկ) |
| Narrative purpose | Երրորդ աշխարհ՝ արհեստ, ապրանք, արժեք |
| Emotional purpose | Ցանկություն, ճշգրտություն |
| Required final appearance | Light sweep-ը անցնում է օղակով, քարը մի պահ վառվում է |

### B. Reference assets
Start՝ `REF_10_INT_JEWELRY_HERO_APPROVED`. **Frames to Video, first frame.** Ingredients-ով տարբերակ՝ F։

### C. Generation settings
Omni Flash 1.2 · 9:16 · 5 վրկ · draft 360p · **3 draft, 2 final** (ապրանքի ռեալիզմը կարևոր է)։

### D. Main video prompt
```
CINEMATOGRAPHY: A slow push-in on an 85mm close-focus lens, about 5 centimeters over the whole shot, constant speed, shallow depth of field, premium 24fps jewelry-campaign cinematography.

SUBJECT: A single polished 18k yellow gold ring with an oval deep pomegranate-red garnet in a four-prong setting, resting upright on a black velvet plinth in a dark atelier.

ACTION: A narrow strip of warm light glides slowly from left to right across the scene: its long soft reflection travels along the gold band, and as it passes behind the stone, the garnet glows from within with deep red fire for a moment, then settles back to its calm glow.

CONTEXT: A dark smoked-glass display wall with a soft vertical gradient of warm light, softly out of focus.

LIGHTING: A 3200K softbox from above, a small hard spotlight from behind and to the left inside the stone, black flags keeping clean dark reflections in the metal; the moving strip light is the only change in lighting.

STYLE: Photorealistic precious metal and gemstone, natural warm gold rather than lemon yellow, restrained saturation, soft highlight roll-off, fine film grain.

MOTION: One slow camera push-in; the ring and the plinth stay perfectly still; only the light moves across them.

REALISM CONSTRAINTS: The ring keeps its exact shape, proportions and four prongs; the stone keeps its oval cut; the velvet keeps its fine pile; there are no hands. All surfaces are plain and unmarked, with no engravings or logos.

AUDIO: Near silence, the faint hum of a quiet room; no music, no voices.
```

### E. Motion-only alternative
```
The camera pushes in very slowly. A narrow strip of warm light glides from left to right; its reflection travels along the gold band and the garnet briefly glows with deep red fire as the light passes. The ring and plinth stay perfectly still and unchanged.
```

### F. Optional variation — Ingredients
Եթե first-frame տարբերակը մատանին «ձևափոխում» է. Ingredients/References to Video՝ `REF_10` + `REF_13` (մատանին երկու մասշտաբով), D prompt-ով։ Ingredients-ը ավելի լավ է պահում օբյեկտի ինքնությունը, բայց պակաս՝ ճշգրիտ կոմպոզիցիան։ Veo 3.1 Lite-ով ingredients-ը միայն 8 վրկ է (C8)։

### G. Quality control
Մագիլների քանակը (4) և ձևը կայուն են, քարի կտրվածքը չի փոխվում, ոսկու արտացոլանքը շարժվում է լույսի հետ տրամաբանորեն, թավիշը չի «լողում», ոչ մի դրոշմ կամ լոգո, ոսկին բնական է։

### H. Common failure modes
| Խնդիր | Ուղղում |
|---|---|
| Մատանին պտտվում կամ տեղաշարժվում է | «the ring stays perfectly still». E prompt |
| Մագիլների քանակը փոխվում է | Ընտրել այլ take կամ F |
| Ոսկին կիտրոնագույն է | Grade |
| Քարը պլաստիկ է | REF_10-ում ուժեղացնել «inclusions, real gemstone depth» |

---

## 10. V07 — S05a: ջահի բյուրեղ (insert)

**A.** S05a · 10:12 → 11:06 · 18 կադր · գեներացիա՝ 4 վրկ · նպատակ՝ peak, հյուրանոցի աշխարհ։
**B.** Start՝ `REF_11_INS_CHANDELIER_CRYSTAL_APPROVED`. Frames to Video, first frame։
**C.** Omni Flash 1.2 կամ Veo 3.1 Lite · 9:16 · 4 վրկ · 1–2 variation։

**D. Main video prompt**
```
CINEMATOGRAPHY: An extremely slow micro push-in on a 100mm macro lens, a few millimeters over the whole shot, very shallow depth of field, premium 24fps hotel-campaign cinematography.
SUBJECT: A single cut-crystal prism pendant of a large chandelier.
ACTION: The pendant turns very slightly on its hook, just a few degrees, so its facets catch and release the light; small sparkles travel across its edges. Its brightest round highlight stays near the center of the frame.
CONTEXT: The other crystals and warm bulbs of the chandelier as soft golden bokeh against a dark warm ceiling.
LIGHTING: Warm 2700K bulbs, physically accurate refraction with a faint spectral fringe.
STYLE: Photorealistic, restrained, soft highlight roll-off, fine film grain.
MOTION: One micro push-in and the slight turn of the pendant.
REALISM CONSTRAINTS: The crystal keeps its exact cut and shape; the bokeh stays round and soft. All surfaces are plain and unmarked.
AUDIO: Near silence; no music, no voices.
```

**E. Motion-only**
```
Extremely slow micro push-in. The crystal pendant turns a few degrees on its hook, its facets catching and releasing the warm light; the brightest highlight stays near the center. Everything else stays still.
```
**F.** Չկա։
**G.** Կլոր փայլը մնում է anchor-ի մոտ (540, 760) օգտագործվող 18 կադրում, բյուրեղը չի ձևափոխվում, bokeh-ը կլոր է։
**H.** Եթե պտույտը շատ մեծ է՝ «just a few degrees», կամ ընտրել ամենահանգիստ 18 կադրը. եթե փայլը անցնում է anchor-ից՝ post-ում reposition (scale ≤ 105%)։

---

## 11. V08 — S05b: մոմ և բյուրեղե բաժակ (insert)

**A.** S05b · 11:06 → 12:00 · 18 կադր · գեներացիա՝ 4 վրկ · նպատակ՝ peak, ռեստորանի աշխարհ։
**B.** Start՝ `REF_12_INS_CANDLE_GLASS_APPROVED`. Frames to Video, first frame։
**C.** Omni Flash 1.2 կամ Veo 3.1 Lite · 9:16 · 4 վրկ · 1–2 variation։

**D. Main video prompt**
```
CINEMATOGRAPHY: An extremely slow micro push-in on a 100mm macro lens, focus held on the rim of the glass, premium 24fps restaurant-campaign cinematography.
SUBJECT: The rim of a crystal wine glass with deep red wine, a candle flame behind it as a large round golden bokeh disc.
ACTION: The candle flame flickers softly, so the round bokeh breathes gently in brightness; the warm red glow of light through the wine ripples faintly on the white linen.
CONTEXT: A festive fine-dining table, dark walnut and warm shadow behind.
LIGHTING: Candlelight at 2700K passing through the wine.
STYLE: Photorealistic glass and liquid, soft highlight roll-off, fine film grain.
MOTION: One micro push-in; only the flame and the light it casts move.
REALISM CONSTRAINTS: The glass keeps its exact shape, the wine surface stays level, there are no hands. All surfaces are plain and unmarked.
AUDIO: A soft candle crackle; no music, no voices.
```

**E. Motion-only**
```
Extremely slow micro push-in with focus on the glass rim. The candle flame flickers softly, the round bokeh breathes gently, and the red glow on the linen ripples faintly. Everything else stays still.
```
**F.** Չկա։
**G.** Bokeh-ի սկավառակը anchor-ում է և կլոր է, բաժակը չի ձևափոխվում։
**H.** Եթե bokeh-ը դառնում է «անկանոն» ձևի՝ ընտրել այլ take կամ օգտագործել REF_12-ը որպես still + post-ում flicker (luma animation)։

---

## 12. V09 — S05c: նռնաքար, macro (insert)

**A.** S05c · 12:00 → 12:18 · 18 կադր · գեներացիա՝ 4 վրկ · նպատակ՝ peak, ապրանքի աշխարհ։
**B.** Start՝ `REF_13_INS_GARNET_MACRO_APPROVED`. Frames to Video, first frame։
**C.** Omni Flash 1.2 · 9:16 · 4 վրկ · 2 variation (ապրանք է)։

**D. Main video prompt**
```
CINEMATOGRAPHY: An extremely slow micro push-in on a 100mm macro lens at about 1:1 magnification, very shallow depth of field, premium 24fps jewelry-campaign cinematography.
SUBJECT: An oval deep pomegranate-red garnet held by polished 18k gold prongs.
ACTION: A soft light moves slowly behind the stone, so the red fire inside the garnet shifts and deepens across its facets; the small round catchlight on its table stays near the center.
CONTEXT: The gold band and black velvet falling into soft darkness.
LIGHTING: The same jewelry lighting: a 3200K softbox from above and a small spotlight from behind.
STYLE: Photorealistic gemstone and metal, real depth rather than red glass, fine film grain.
MOTION: One micro push-in; only the light inside the stone changes.
REALISM CONSTRAINTS: The stone keeps its oval cut and facets, the prongs keep their shape and number. No engravings or logos.
AUDIO: Near silence; no music, no voices.
```

**E. Motion-only**
```
Extremely slow micro push-in. The red fire inside the garnet shifts and deepens as light moves behind it; the catchlight stays near the center. The stone and prongs stay perfectly still and unchanged.
```
**F.** Չկա։
**G.** Քարը նույնն է, ինչ REF_10/REF_13-ում, catchlight-ը anchor-ում, մագիլները կայուն են։
**H.** Եթե քարը «եռում» է (noise-ի պես փոփոխվող նիստեր)՝ ընտրել ամենահանգիստ 18 կադրը կամ Veo 3.1 Lite։

---

## 13. V10 — S05d: մարմարի արտացոլանք (insert)

**A.** S05d · 12:18 → 13:12 · 18 կադր · գեներացիա՝ 4 վրկ · նպատակ՝ peak, վերադարձ լոբբի։
**B.** Start՝ `REF_14_INS_MARBLE_REFLECTION_APPROVED`. Frames to Video, first frame։
**C.** Omni Flash 1.2 կամ Veo 3.1 Lite · 9:16 · 4 վրկ · 1–2 variation։

**D. Main video prompt**
```
CINEMATOGRAPHY: A very slow lateral micro-slide from left to right, a few centimeters, camera about 10 centimeters above a polished marble floor, 100mm macro lens, premium 24fps hotel-campaign cinematography.
SUBJECT: The reflection of a lit fir tree and a chandelier in polished warm-white marble.
ACTION: The round golden bokeh of the reflected tree lights shifts gently with parallax as the camera slides; a few lights twinkle softly.
CONTEXT: The same five-star hotel lobby, dissolved into warm blur above the floor line.
LIGHTING: Warm 2700-3000K light, a physically correct mirrored reflection softened by the marble's micro-texture.
STYLE: Photorealistic, soft highlight roll-off, fine film grain.
MOTION: One slow lateral camera slide; only the reflections and twinkle change.
REALISM CONSTRAINTS: The marble veining stays fixed to the floor and moves with correct parallax; the reflection stays consistent with the lights above. All surfaces are plain and unmarked.
AUDIO: Quiet lobby room tone; no music, no voices.
```

**E. Motion-only**
```
Very slow lateral slide from left to right just above the marble floor. The reflected round bokeh of the tree lights shifts with natural parallax and a few lights twinkle softly. Everything else stays still.
```
**F.** Չկա։
**G.** Երակները «կպած» են հատակին, չեն լողում, ամենապայծառ bokeh-ը anchor-ի մոտ է կադրի կեսին։
**H.** Եթե երակները լողում են՝ locked-off + միայն twinkle (E prompt-ից հանել slide-ը), շարժումը post-ում 2.5D։

---

## 14. V11 — S06B: նույն կանաչ դուռը փակվում է

### A. Shot information
| | |
|---|---|
| Shot | S06B · 14:12 → 17:00 · 60 կադր (գեներացիա՝ 5 վրկ) |
| Narrative purpose | Վերադարձ իրականություն. հաճախորդը տեսնում է միայն մուտքը |
| Emotional purpose | Դադար, ինքնաճանաչում |
| Required final appearance | Դուռը փակվում է մինչև լույսի բարակ գիծ, վերջին կադրը = REF_01-ի framing (post-ի digital pull-out-ից հետո) |

### B. Reference assets
Start՝ `REF_02_EXT_DOOR_OPEN_APPROVED`, End՝ `REF_03_EXT_DOOR_SEAM_APPROVED`. **Frames to Video, first + last.**
**Անվճար fallback.** V01-ը reverse (բացվելը դառնում է փակվել, digital push-in-ը՝ pull-out)։ Քանի որ ձյունը post-ում է, reverse-ը չի մատնվում։ Միակ նշանը կարող է լինել մշուշի շարժումը։ Այդ դեպքում post-ում մշուշի շերտը փոխարինել։

### C. Generation settings
Omni Flash 1.2 (կամ Veo 3.1 Lite, First and last, 6 վրկ) · 9:16 · 5 վրկ · 2 variation. **Գեներացնել միայն եթե V01 reversed-ը չի անցնում QC-ն։**

### D. Main video prompt
```
CINEMATOGRAPHY: A locked-off shot on a tripod, 35mm lens, eye level, premium 24fps commercial cinematography. The camera stays perfectly still for the entire shot.

SUBJECT: The same weathered dark bottle green steel entrance door of an old Yerevan apartment building at night, standing open inward with its doorway full of warm golden light.

ACTION: The door swings slowly closed toward its frame, rotating on its left hinges as one rigid flat steel panel, at an even, heavy pace, until only a very thin straight vertical line of golden light remains along its right edge. It settles softly without slamming.

CONTEXT: A quiet winter night, the rose-grey tuff wall, the snowy concrete canopy, two snow-covered steps, the small intercom plate on the right.

LIGHTING: As the door closes, the warm 3000K trapezoid of light on the snowy steps narrows to a thin line and the haze in front of the entrance dims, leaving the cold blue-grey night ambience and the dim orange sodium rim from the upper left.

STYLE: Photorealistic premium hotel-campaign look, restrained contrast, desaturated cool shadows, fine 35mm film grain.

MOTION: Only the door, the shrinking light and the haze move. The air is still and clear.

REALISM CONSTRAINTS: The door keeps its exact size, paint, wear and rectangular shape; the frame, wall, canopy, steps and intercom stay fixed and unchanged. All surfaces are plain and unmarked.

AUDIO: Winter night ambience and the slow creak of a heavy steel door closing; no music, no voices.
```

### E. Motion-only alternative
```
The camera stays perfectly still. The door swings slowly closed on its left hinges as one rigid steel panel until only a thin straight vertical line of golden light remains along its right edge; the light on the snowy steps narrows to a line. Everything else stays perfectly still and unchanged.
```

### F. Optional variation
Չկա (V01 reverse-ը արդեն այլընտրանք է)։

### G. Quality control
Նույնը, ինչ V01-ի G-ն, գումարած. վերջին կադրը պետք է համընկնի REF_03-ի հետ, լույսի գիծը մաքուր է և ուղիղ, դուռը նույնն է, ինչ S01-ում (համեմատել side-by-side)։

### H. Common failure modes
V01-ի H-ի նույն ցանկը, գումարած՝ «դուռը փակվում է, ապա նորից բացվում»՝ կարճացնել 4 վրկ կամ օգտագործել fallback-ը։

---

## 15. A / B / C HOOK VARIATIONS

> **Կանոն.** Credit-ներ չենք ծախսում B և C-ի վրա, մինչև Hook A-ն (V01) չի անցել Gate 4-ը։ B-ն և C-ն կառուցվում են **արդեն գեներացված clip-երից**, ուստի լրացուցիչ credit պետք չէ։ Միայն optional V12-ը (Hook B-ի համար) պահանջում է գեներացիա։

### Hook A — THE DOOR (հիմնական)

| | |
|---|---|
| Առաջին 2 վրկ | 00:00 կիսաբաց կանաչ դուռ, ոսկե լույսի ճեղք → դուռը անմիջապես բացվում է → 02:00-ին ~45° |
| Reference-ներ | REF_01, REF_02 |
| Image prompt | 04-ում (REF_01, REF_02) |
| Flow prompt | V01 (բաժին 4) |
| Տեսախցիկ | Locked-off + digital push-in 100% → 108% |
| Անցում հիմնական ֆիլմին | Սա հենց հիմնական ֆիլմն է (T1 light burst → S02) |
| Բարդություն | Միջին (դռան ֆիզիկա) |
| Կրեատիվ առավելություն | Մաքուր curiosity gap, ամենաուժեղ մշակութային ճանաչումը, աշխատում է առանց ձայնի |

### Hook B — THE REVERSE REVEAL

| | |
|---|---|
| Առաջին 2 վրկ | 00:00 շքեղ լոբբի (REF_05-ի կադր) → տեսախցիկը հետ է գնում → 01:12-ից կանաչ դռան եզրը մտնում է կադր ձախից → 02:00-ին door-edge wipe դեպի դուրս |
| Կառուցվածք (փոխարինում է 00:00–05:12-ը) | **00:00–02:12**՝ V02 reversed (լոբբիից դեպի շեմ). **02:06–02:12**՝ T11 door-edge wipe. **02:12–05:12**՝ արտաքին, V01 reversed (դուռը կամաց փակվում է, digital pull-out 108% → 100%). VO1 02:18–05:06-ը ընկնում է սովորական դռան վրա. **05:12**՝ T2 hard cut S03A, հետո ֆիլմը անփոփոխ |
| Reference-ներ | REF_05, REF_04, REF_02, REF_01 (նորերը պետք չեն) |
| Image prompt | Պետք չէ |
| Flow prompt | Պետք չէ, բացի optional **V12**-ից (եթե V02 reversed-ում reverse-ը նկատելի է, օր.՝ մշուշի կամ տոնածառի լույսերի շարժումը). |
| Տեսախցիկ | Dolly հետ (reverse) |
| Անցում հիմնական ֆիլմին | 05:12 hard cut S03A |
| Բարդություն | Ցածր (միայն մոնտաժ). միջին, եթե V12 |
| Կրեատիվ առավելություն | Առաջին կադրը առավելագույն գեղեցկություն է. լավ է «սառը» լսարանի և retargeting-ի համար. VO1-ը բառացի նկարագրում է այն, ինչ տեսնում ենք |

**Optional V12 — native lobby pull-back** (Frames to Video, first `REF_05`, last `REF_04`, Omni Flash 1.2, 9:16, 6 վրկ)
```
CINEMATOGRAPHY: A smooth backward dolly shot on a 35mm lens, 1.5 meters high, straight along the central axis of the lobby, constant speed, level horizon, vertical lines stay vertical, premium 24fps commercial cinematography.
SUBJECT: An empty contemporary five-star hotel lobby at night during the New Year season.
ACTION: The camera glides straight backward about 3 meters toward the entrance until it stands in the open doorway; the inner edge of the open dark bottle green steel door slides into the left side of the frame in the foreground. The warm micro-lights of the fir tree twinkle very gently.
LIGHTING: Warm 2700-3000K light from the chandelier, coves, onyx wall and tree; reflections in the marble shift naturally with the movement.
STYLE: Photorealistic, restrained modern classical luxury, fine 35mm film grain.
MOTION: Only the camera moves; columns pass with correct parallax.
REALISM CONSTRAINTS: The same ceiling height, columns, one chandelier and one tree throughout. The lobby is empty. All surfaces are plain and unmarked.
AUDIO: Soft lobby room tone; no music, no voices.
```

### Hook C — THE CURIOSITY MESSAGE

| | |
|---|---|
| Առաջին 2 վրկ | Նույն S01-ը. 00:03-ից տեքստ՝ **«Ի՞նչ կա այս դռան հետևում։»**, մինչև 01:12, ապա մարում է 6 կադրում, մինչ դուռը բացվում է |
| Տեքստի դիզայն | Noto Sans Armenian Regular, 58 px, `#F4EDE3`, կենտրոնացված, y ≈ 330–400 (ծածկի վերևում, մութ երկնքի/պատի վրա), fade-in 4 կադր, թեթև 2.5D drift (y −6 px 36 կադրում), drop shadow 0 2 12 rgba(0,0,0,0.45) |
| Reference-ներ | REF_01 (նոր պատկեր պետք չէ) |
| Flow prompt | Պետք չէ (V01) |
| Տեսախցիկ | Նույնը, ինչ A |
| Անցում հիմնական ֆիլմին | Նույնը, ինչ A |
| Բարդություն | Ամենացածրը |
| Կրեատիվ առավելություն | Բացահայտ հարց այն դիտողների համար, որոնք վիզուալ hook-ը արագ չեն «կարդում». ռիսկ՝ թեթևակի նվազեցնում է պրեմիում զգացողությունը |
| Այլընտրանքային տեքստ | «Հաճախորդը տեսնում է միայն սա։» (ավելի ուղիղ բիզնես ուղերձ, բայց կրկնում է VO2-ը) |

**Թեստավորման առաջարկ ($100).** Առաջին փուլում A ընդդեմ C (նույն ֆիլմը, տարբեր առաջին 2 վրկ), 48 ժամ, ապա B-ն հաղթողի դեմ։ Համեմատել thumb-stop rate-ը և «ԴՈՒՌ» DM-ները (տես 01, բաժին 10)։
