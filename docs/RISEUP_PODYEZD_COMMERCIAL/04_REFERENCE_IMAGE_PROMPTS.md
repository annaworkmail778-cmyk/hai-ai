# 04 — REFERENCE IMAGE PROMPTS
## RISEUP — «Մուտքը» · 14 reference image · Nano Banana 3 (Google Flow)

Այս ֆայլը պարունակում է ֆիլմի բոլոր keyframe/reference պատկերների prompt-ները։ Prompt-ները անգլերեն են և պատրաստ են copy-paste-ի համար։ Բացատրությունները հայերեն են։

---

## 0. Ինչպես օգտագործել այս ֆայլը

### 0.1 Գործիք և կարգավորումներ

| Կարգավորում | Արժեք | Կարգավիճակ |
|---|---|---|
| Գործիք | Google Flow → Image → **Nano Banana 3** | Հաստատված. Flow help-ի համաձայն՝ native 1K/2K, մինչև 14 reference image |
| Resolution | **2K** | Հաստատված (native 2K) |
| Aspect ratio | **9:16** | Առաջարկ. UI-ում ստուգել, որ 9:16-ը հասանելի է պատկերի համար։ Եթե չէ՝ գեներացնել ամենամոտ ուղղահայաց ձևաչափով (օր.՝ 3:4) և crop անել 9:16, կոմպոզիցիան պլանավորելով կենտրոնում |
| Outputs / prompt | 4 (եթե UI-ն թույլ է տալիս) | Առաջարկ |
| Nano Banana Pro | **Չօգտագործել** | Flow help. retire է լինում 2026-12-22-ին, հասանելի է միայն Ultra-ով |

### 0.2 Reference-ների օգտագործման կանոններ

1. **Grade anchors.** `REF_01`-ը (արտաքին) և `REF_05`-ը (ներքին) հաստատվելուց հետո **կցվում են որպես reference** բոլոր հաջորդ պատկերներին՝ համապատասխանաբար արտաքին կամ ներքին։ Prompt-ում միշտ ասվում է, թե reference-ից **ինչ** վերցնել (օր.՝ «match the lighting, color grade and film grain of the attached image»)։ Reference-ը չի նշանակում ավտոմատ պատճենում։ Եթե չնշես, մոդելը կարող է վերցնել կոմպոզիցիան, երբ քեզ պետք էր միայն գույնը։
2. **Edit, ոչ թե վերագեներացում.** `REF_02`, `REF_03`, `REF_07`-ը ստեղծվում են հաստատված պատկերի **խմբագրմամբ** (attach + «Edit this image…»), ոչ թե նոր prompt-ով։ Այսպես framing-ը, պատը և լույսը մնում են նույնը։
3. **Ոչ ավելի, քան 3 հաջորդական edit մեկ պատկերի վրա.** Շատ edit-ներից հետո որակը կարող է վատանալ (մանրամասները «լողում» են)։ Եթե 3 edit-ից հետո արդյունք չկա, վերադառնալ հաստատված master-ին և անել մեկ, ավելի ճշգրիտ edit։
4. **Master-ը չի վերագրվում.** Յուրաքանչյուր տարբերակ պահվում է `_v01`, `_v02`… անվամբ։ Հաստատվածը նշվում է `_APPROVED`։
5. **Collage չի օգտագործվում.** Յուրաքանչյուր reference մեկ առանձին, ամբողջական կադր է։
6. **Upscale չենք անում reference-ները.** 2K-ը բավարար է Frames to Video-ի համար, որը աշխատում է 720p-ով։

### 0.3 Ինչ է սովորաբար սխալ ստացվում (և ինչպես ուղղել)

| Խնդիր | Ուղղում |
|---|---|
| Intercom-ի կամ պատի վրա հայտնվում են թվեր/տառեր | Edit. «Remove every number and letter from the intercom plate; keep the plate plain brushed steel with one round button» |
| Դուռը շատ նոր է կամ, հակառակը, փտած | Edit. «Make the paint wear subtler: chips only at the edges and a light rust bloom along the bottom; the door must look solid and maintained» |
| Օդում ձյուն է հայտնվել | Edit. «Remove all falling snowflakes from the air; keep the snow on the ground and canopy» |
| Լոբբիում 2+ ջահ | Edit. «Keep only the single large central chandelier; remove the others and continue the coffered ceiling» |
| Ոսկին կիտրոնագույն/նարնջագույն է | Edit. «Make the gold a natural warm polished 18k yellow gold with neutral white reflections, less saturated» |
| «Fantasy պալատ» էսթետիկա | Prompt-ում ուժեղացնել «contemporary five-star hotel, restrained modern classical architecture» |
| Plastic / CGI տեսք | Ավելացնել «photographed with a real cinema camera; natural imperfections; subtle film grain» և նվազեցնել ածականները |

---

## 1. ԱՐՏԱՔԻՆ ԴՈՒՌ (գեներացնել առաջինը)

### REF_01 — EXT_DOOR_AJAR · ★ MASTER / GRADE ANCHOR

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_01_EXT_DOOR_AJAR` |
| 2 | Purpose | Ֆիլմի առաջին կադրը (V01 first frame), արտաքին աշխարհի grade anchor, դռան continuity master, Hook A/C առաջին կադր |
| 3 | Composition | 9:16, սիմետրիկ. դուռը կենտրոնում, վերին եզրը կադրի վերևից ~28%, շեմը ~74%. ծածկը դռան վերևում, ձյունոտ աստիճանները՝ ներքևի 20%-ում. intercom-ը դռան աջ կողմում. աջ եզրին լույսի ճեղք |
| 4 | Camera position | Ուղիղ դիմացից, 1.45 մ բարձրություն, դռնից ~3 մ, horizon level, ուղղահայացները ուղիղ |
| 5 | Lens perspective | 35mm, բնական perspective, առանց wide distortion. դուռը սուր, պատի եզրերը թեթևակի փափուկ |
| 6 | Subject | Մուգ շշականաչ պողպատե մուտքի դուռ, 8–10 սմ կիսաբաց դեպի ներս, ճեղքից տաք ոսկե լույս |
| 7 | Architectural details | Տուֆե պատ, բաց մոխրագույն բետոնե շրջանակ, բետոնե ծածկ ձյան բարակ շերտով, երկու մաշված բետոնե աստիճան, intercom (առանց նշանների) |
| 8 | Lighting setup | Սառը կապտամոխրագույն ambient. նատրիումային լապտեր կադրից դուրս, վերևից-ձախից (թույլ նարնջագույն rim). տաք 3000K լույս միայն ճեղքից. թեթև մշուշ ճեղքի մոտ |
| 9 | Material details | Satin ներկ քերծվածքներով, տակից հին բաց կանաչ շերտ և մերկ պողպատ, ժանգ ներքևի եզրին. տուֆի ծակոտկեն մակերես. ձյան հատիկավորություն. թաց բետոն այնտեղ, որտեղ ընկնում է լույսը |
| 10 | Color palette | Կապտամոխրագույն `#2B3540`–`#5C6B78`, դուռ `#22332F`, տուֆ `#7A6A68`, նատրիում `#C9792E` (թույլ), դռան լույս `#FFD9A0` |
| 11 | Realism requirements | Դուռը ամուր և «ապրած» է, ոչ թե ավերված. ոչ մի տեքստ. ձյուն օդում չկա. ներսը չի երևում, միայն լույս |
| 12 | Consistency locks | Դռան չափերը, գույնը, բռնակը (աջում), ծխնիների կողմը (ձախ), intercom-ի դիրքը, ծածկը, աստիճանները, լույսի ուղղությունը, framing-ը (S06B-ն ավարտվում է նույն framing-ով) |

**13. Full prompt**
```
Vertical 9:16 photograph, a still from a premium cinematic commercial. Winter night in Yerevan. A straight-on, eye-level view, camera 1.45 meters high and about 3 meters away, 35mm lens, of the ground-floor entrance of an old 1970s Soviet-era apartment building.

In the center of the frame stands a single-leaf steel entrance door painted dark bottle green. Its aged satin paint is chipped along the edges, revealing an older lighter green layer and bare grey steel, with a light orange-brown rust bloom along the bottom edge and around the handle. The door has a flat panel with a slightly raised rectangular border and a vertical bent steel bar handle on its right side. The door is hinged on its left and stands open inward by only 8 to 10 centimeters: through this narrow vertical gap along its right edge, warm golden 3000K light glows from inside, bright but soft, with nothing recognizable inside, only warm hazy light.

The door sits in a pale grey painted concrete surround within a wall of rough-cut rose-grey volcanic tuff stone blocks with natural weathering. Above it, a flat concrete canopy carries a thin layer of snow on its top edge. Below, two worn concrete steps are covered in fresh snow; where the thin wedge of warm light falls across the steps, the snow has softened and the concrete glistens wet. On the wall to the right of the door, at shoulder height, there is a small brushed-steel intercom plate with a round speaker grille and a single round button.

Lighting: cold blue-grey night ambience reflected from the snow; a distant sodium streetlight out of frame at the upper left adds a dim orange rim to the left edges of the canopy and the stone; the only rich, warm light comes from the door gap. A thin, low-density haze catches the light near the gap.

Composition: the door is centered and symmetrical, its top edge about 28 percent from the top of the frame and its threshold about 74 percent from the top; the snowy steps fill the lower part of the frame. The air is still and clear.

Photorealistic, natural materials, restrained contrast, desaturated cool shadows that keep their detail, soft highlight roll-off, fine 35mm film grain, shot like a high-end hotel brand campaign rather than a dramatic movie poster. All surfaces are plain and unmarked, with no lettering, numbers, signage or logos anywhere in the frame.
```

---

### REF_02 — EXT_DOOR_OPEN (edit of REF_01)

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_02_EXT_DOOR_OPEN` |
| 2 | Purpose | V01-ի last frame, V11-ի first frame, Hook B-ի արտաքին կադր |
| 3 | Composition | **Նույնը, ինչ REF_01**, պիքսել առ պիքսել նույն framing |
| 4 | Camera position | Նույնը, ինչ REF_01 |
| 5 | Lens perspective | Նույնը, 35mm |
| 6 | Subject | Նույն դուռը՝ ~70° բաց դեպի ներս, բացվածքը լցված է տաք լույսով |
| 7 | Architectural details | Անփոփոխ |
| 8 | Lighting setup | Բացվածքից տաք լույսի լայն սեղանաձև շերտ աստիճանների և ձյան վրա. մշուշը դռան առջև լուսավորված. սառը ambient-ը և նատրիումի rim-ը անփոփոխ |
| 9 | Material details | Դռան աջ եզրը և ներսի կողմի նեղ շերտը տեսանելի են (նույն կանաչ, ավելի քիչ մաշված) |
| 10 | Color palette | REF_01 + ավելի շատ `#FFD9A0` |
| 11 | Realism requirements | Դուռը նույն չափի և ձևի է, պտտված ձախ ծխնիների շուրջ. բացվածքում ոչ մի ճանաչելի ինտերիեր. լույսի ձևը համապատասխանում է բացվածքին |
| 12 | Consistency locks | Ամեն ինչ REF_01-ից, բացի դռան անկյունից և լույսի քանակից |

**13. Full prompt** (attach `REF_01_EXT_DOOR_AJAR_APPROVED`)
```
Edit this image. Keep the camera position, framing, lens, the building, the tuff stone wall, the concrete surround, the canopy, the snowy steps, the intercom plate, the lighting direction and the color grade exactly the same.

Change only the door: it is now swung open inward to about 70 degrees, rotating on its left hinges, so the door panel is seen edge-on, receding into the doorway along the left side of the opening, with a narrow slice of its inner face visible. The door keeps exactly the same size, dark bottle green paint, wear and handle.

The doorway is now filled with bright, warm golden 3000K light and soft glowing haze, with no recognizable interior visible, only luminous warm light. This light spills out through the doorway onto the snowy steps as a wide trapezoid of golden light reaching toward the camera, and lights the thin haze in front of the entrance. The cold blue-grey night and the dim orange sodium rim from the upper left remain unchanged. No falling snow in the air. All surfaces remain plain and unmarked.
```

---

### REF_03 — EXT_DOOR_SEAM (edit of REF_01)

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_03_EXT_DOOR_SEAM` |
| 2 | Purpose | V11-ի last frame (դուռը գրեթե փակ), S06B-ի վերջին կադր, S07-ի «լույսի գծի» աղբյուր |
| 3 | Composition | **Նույնը, ինչ REF_01** |
| 4 | Camera position | Նույնը |
| 5 | Lens perspective | Նույնը |
| 6 | Subject | Նույն դուռը՝ գրեթե փակ, աջ եզրով 2–3 սմ բարակ ուղղահայաց ոսկե լույսի գիծ |
| 7 | Architectural details | Անփոփոխ |
| 8 | Lighting setup | Տաք լույսի շատ նեղ գիծ աստիճանների վրա. տեսարանը գերազանցապես սառն է |
| 9 | Material details | Անփոփոխ |
| 10 | Color palette | Գերազանցապես սառը, մեկ բարակ `#FFD9A0` գիծ |
| 11 | Realism requirements | Լույսի գիծը մաքուր և ուղիղ է, ոչ թե glow-ի բիծ |
| 12 | Consistency locks | Ամեն ինչ REF_01-ից, բացի ճեղքի լայնությունից |

**13. Full prompt** (attach `REF_01_EXT_DOOR_AJAR_APPROVED`)
```
Edit this image. Keep the camera position, framing, lens, the building, the wall, the canopy, the snowy steps, the intercom plate, the lighting direction and the color grade exactly the same.

Change only the door: it is now almost closed, open inward by just 2 to 3 centimeters, so that only a very thin, straight vertical line of warm golden light remains along its right edge, from the top of the door to the threshold. The thin wedge of warm light on the snowy steps becomes a narrow, faint line. The rest of the scene is dominated by the cold blue-grey night. No falling snow in the air. All surfaces remain plain and unmarked.
```

---

## 2. ՀՅՈՒՐԱՆՈՑԻ ԼՈԲԲԻ (գեներացնել երկրորդը)

### REF_05 — INT_LOBBY_WIDE · ★ MASTER / GRADE ANCHOR (գեներացնել REF_04-ից առաջ)

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_05_INT_LOBBY_WIDE` |
| 2 | Purpose | Առաջին reveal-ի գլխավոր կադր, V02-ի last frame, ներքին աշխարհների grade anchor, S06A-ի աղբյուր |
| 3 | Composition | 9:16, կենտրոնական առանցքով սիմետրիա. ջահը վերին 35%-ում կենտրոնում, տոնածառը աջ միջին պլանում, ընդունարանը և օնիքսի պատը հեռավոր կենտրոնում, մարմարե հատակը ներքևի 35%-ում արտացոլանքներով |
| 4 | Camera position | Կենտրոնական առանցքի վրա, 1.5 մ բարձրություն, horizon level, ուղղահայացները ուղիղ |
| 5 | Lens perspective | 35mm, խորը տարածություն, առանց ծայրերի distortion |
| 6 | Subject | Դատարկ, լուռ հինգաստղանի լոբբի ամանորյա գիշերով |
| 7 | Architectural details | Կրկնակի բարձրություն (~8 մ), coffered առաստաղ cove լույսով, մեղրագույն քարե panel-ներ արույրե ակոսներով, քառակուսի քարե սյուներ արույրե հիմքերով, ընկույզ-արույր ընդունարան, օնիքսի պատ, զույգ զմրուխտ թավշե բազկաթոռ, կլոր մարմարե սեղանիկ |
| 8 | Lighting setup | Ջահ (~2700K), cove (3000K), օնիքսի սաթագույն փայլ (2800K), տոնածառի տաք-սպիտակ լույսեր. թեթև մշուշ. խորը, բայց ընթեռնելի ստվերներ սյուների հետևում |
| 9 | Material details | Փայլեցված Calacatta-ի տիպի մարմար իրական երակներով և արտացոլանքներով, խոզանակված արույր (ոչ թե հայելային ոսկի), բյուրեղի բեկում, թավշի կլանող մակերես |
| 10 | Color palette | Փղոսկր `#EFE6D8`, մեղր `#C8A57A`, արույր `#B08D57`, սաթ `#D9922E`, զմրուխտ `#1F4A3C`, ստվեր `#14100C`, նռան կարմիր զարդեր `#8E1F2A` |
| 11 | Realism requirements | Մեկ ջահ, մեկ տոնածառ, ոչ մի ցուցանակ, ոչ մի պատուհան, ոչ մի մարդ. իրական մասշտաբ (սյուները ~1 մ լայնություն). ոչ մի fantasy պալատ |
| 12 | Consistency locks | Առանցքը, ջահի դիրքը և ձևը, տոնածառի դիրքը (աջ), հատակի նախշը, զմրուխտ բազկաթոռները, գունային palette-ը (բոլոր ներքին կադրերի համար) |

**13. Full prompt**
```
Vertical 9:16 photograph, a still from a premium cinematic commercial for a contemporary five-star hotel. A late-night, empty, silent hotel lobby during the New Year season, seen straight down its central axis from eye level, camera 1.5 meters high, 35mm lens, level horizon, perfectly vertical lines.

Architecture: a symmetrical double-height lobby about 8 meters tall with a coffered plaster ceiling and warm indirect cove lighting. The walls are clad in smooth honey-toned natural stone panels with thin brushed-brass reveals. Two rows of square stone columns with brushed-brass bases recede in an even rhythm toward the back. At the far end stands a low reception desk of dark walnut and brushed brass, in front of a wall of backlit onyx glowing a soft amber. The floor is polished warm-white Calacatta-style marble in large 120-centimeter slabs, book-matched along the central axis, with soft grey and faint gold veining, reflecting the lights.

A single large tiered crystal chandelier, about 2.5 meters wide, hangs on the central axis in the upper third of the frame. On the right side of the middle ground stands one tall natural fir tree, about 5 meters high, decorated with restraint: warm-white micro lights, champagne-gold and deep pomegranate-red ornaments. In the left middle ground, a pair of low armchairs upholstered in deep emerald-green velvet face a round marble side table.

Lighting: warm 2700-3000K practical light from the chandelier, the ceiling coves, the onyx wall and the tree; soft, physically accurate reflections on the marble; deep but detailed warm shadows behind the columns; a very light haze that softens the glow of the chandelier.

Photorealistic, restrained modern classical luxury rather than a palace, believable scale, ivory whites that stay white, gold that reads as brushed metal, soft highlight roll-off, fine 35mm film grain. No people. No windows. All surfaces are plain and unmarked, with no lettering, signage or logos anywhere in the frame.
```

---

### REF_04 — INT_LOBBY_THRESHOLD (REF_05 + REF_01-ի հիման վրա)

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_04_INT_LOBBY_THRESHOLD` |
| 2 | Purpose | V02-ի first frame. ապացույց, որ անցել ենք կանաչ դռնով. S06A-ի վերջին կադրի ձևը |
| 3 | Composition | REF_05-ի նույն առանցքը, ~3 մ ավելի հետևից. ձախ 15%-ում կանաչ դռան ներսի եզրը (foreground, out of focus), կադրի վերին և ստորին եզրերում դռան շրջանակի թեթև ստվեր |
| 4 | Camera position | Ճիշտ դռան շեմին, 1.5 մ, նույն առանցք |
| 5 | Lens perspective | 35mm, նույնը, ինչ REF_05 |
| 6 | Subject | Լոբբին, որը երևում է բացված կանաչ դռան միջով |
| 7 | Architectural details | Նույնը, ինչ REF_05, գումարած սյուների մեկ լրացուցիչ զույգ foreground-ում (ավելի հետևից ենք նայում) |
| 8 | Lighting setup | Նույնը, ինչ REF_05. դռան եզրը լուսավորված է ներսի տաք լույսով |
| 9 | Material details | Դռան ներսի կողմը նույն շշականաչ ներկով, ավելի քիչ մաշված, մետաղական եզր |
| 10 | Color palette | REF_05 + դռան կանաչ `#22332F` |
| 11 | Realism requirements | Ջահը, տոնածառը, սյուները նույն ձևով և դասավորությամբ. ոչ մի նոր տարր |
| 12 | Consistency locks | Լոբբին՝ REF_05-ից, դռան եզրը՝ REF_01-ից |

**13. Full prompt** (attach `REF_05_INT_LOBBY_WIDE_APPROVED` + `REF_01_EXT_DOOR_AJAR_APPROVED`)
```
Use the first attached image as the exact reference for the hotel lobby: the same architecture, chandelier, fir tree, columns, marble floor, armchairs, reception desk, lighting and color grade. Use the second attached image only as the reference for the color and paint of the dark bottle green steel door.

Show the same lobby from about 3 meters further back along the same central axis, with the camera standing exactly in the open entrance doorway, 1.5 meters high, 35mm lens, level horizon. On the left edge of the frame, occupying about 15 percent of the width, the inner face and edge of the open dark bottle green steel door are visible in the foreground, softly out of focus and lit by the warm lobby light. One more pair of stone columns is visible in the foreground because we are further back. The single chandelier remains on the central axis, the fir tree remains on the right.

Photorealistic, the same warm 2700-3000K light, the same fine 35mm film grain. No people. All surfaces are plain and unmarked, with no lettering, signage or logos.
```

---

## 3. ՌԵՍՏՈՐԱՆ (գեներացնել երրորդը)

### REF_06 — EXT_SHUTTER_LOW

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_06_EXT_SHUTTER_LOW` |
| 2 | Purpose | V03-ի first frame. «ևս մեկ սովորական մուտք» |
| 3 | Composition | 9:16, ուղիղ դիմացից. ժալյուզին կենտրոնում, լայնությունը ~70% կադրի. 30% բարձրացված, տակից տաք լույսի հորիզոնական շերտ ձյան վրա |
| 4 | Camera position | 1.3 մ, ժալյուզիից ~3.5 մ, level |
| 5 | Lens perspective | 35mm |
| 6 | Subject | Գետնահարկի հին խանութի ծալքավոր մետաղական ժալյուզի |
| 7 | Architectural details | Տուֆե պատ (նույն վարդա-մոխրագույն), ժալյուզու վերևում մետաղական տուփ, ձյունոտ մայթ, նույն սառը գիշեր |
| 8 | Lighting setup | Նույն արտաքին look-ը (REF_01). տաք 3000K լույս ժալյուզու տակից, ձյան վրա լույսի երկար շերտ |
| 9 | Material details | Մոխրագույն ներկած ծալքավոր պողպատ, քերծվածքներ, փոշի, թեթև ժանգ ներքևի եզրին |
| 10 | Color palette | REF_01-ի արտաքին palette |
| 11 | Realism requirements | Ոչ մի գրաֆիտի, տեքստ, ցուցանակ. ձյուն օդում չկա |
| 12 | Consistency locks | Framing (REF_07-ի համար), արտաքին look |

**13. Full prompt** (attach `REF_01_EXT_DOOR_AJAR_APPROVED` as style reference)
```
Match the lighting, color grade, night atmosphere and film grain of the attached image exactly; do not copy its door or composition.

Vertical 9:16 photograph, a still from a premium cinematic commercial. Winter night in Yerevan. A straight-on, eye-level view, camera 1.3 meters high and 3.5 meters away, 35mm lens, of an old ground-floor shopfront in a wall of rough rose-grey volcanic tuff stone. A corrugated steel roller shutter, painted a dull worn grey with scuffs and a light rust line along its bottom edge, covers the shop opening and fills about 70 percent of the frame width, with its steel roller box above. The shutter is raised about 30 percent from the ground: from beneath it, warm golden 3000K light pours out horizontally across the snowy pavement in a long glowing band, with nothing recognizable visible inside except warm hazy light.

Cold blue-grey night ambience, a dim orange sodium rim from the upper left, a thin haze in the warm light, fresh snow on the pavement, the air still and clear. Photorealistic, restrained contrast, fine 35mm film grain. All surfaces are plain and unmarked, with no graffiti, lettering, numbers, signage or logos anywhere in the frame.
```

---

### REF_07 — EXT_SHUTTER_OPEN (edit of REF_06)

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_07_EXT_SHUTTER_OPEN` |
| 2 | Purpose | V03-ի last frame |
| 3 | Composition | Նույնը, ինչ REF_06 |
| 4 | Camera position | Նույնը |
| 5 | Lens perspective | Նույնը |
| 6 | Subject | Ժալյուզին ~90% բարձրացված, բացվածքը լցված է պայծառ տաք լույսով |
| 7 | Architectural details | Անփոփոխ |
| 8 | Lighting setup | Բացվածքից տաք լույսը լցնում է մայթը և մշուշը |
| 9 | Material details | Ժալյուզու ստորին եզրը (մետաղական ձող) երևում է վերևում |
| 10 | Color palette | Գերակշռող `#FFD9A0` բացվածքում |
| 11 | Realism requirements | Ներսը չի երևում որպես ինտերիեր |
| 12 | Consistency locks | Framing, պատ, ձյուն |

**13. Full prompt** (attach `REF_06_EXT_SHUTTER_LOW_APPROVED`)
```
Edit this image. Keep the camera, framing, wall, roller box, pavement, lighting direction and color grade exactly the same. Change only the roller shutter: it is now raised about 90 percent, so only its bottom bar and a few slats are visible at the top of the opening. The whole opening is now filled with bright, warm golden 3000K light and glowing haze, with no recognizable interior, and the warm light floods the snowy pavement toward the camera. No falling snow in the air. All surfaces remain plain and unmarked.
```

---

### REF_08 — INT_RESTAURANT_TABLE

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_08_INT_RESTAURANT_TABLE` |
| 2 | Purpose | V04-ի first frame, ռեստորանի աշխարհի master |
| 3 | Composition | 9:16, սեղանի երկարությամբ 3/4 անկյան տակ. hero ափսեն ներքևի երրորդում՝ կենտրոնից ձախ (lateral slide-ի համար տեղ աջում), մոմերը և բաժակները միջին պլանում, տուֆի կամարը հետին պլանում bokeh-ով |
| 4 | Camera position | 1.2 մ (նստած աչքի բարձրություն), սեղանի եզրից ~1 մ, մի փոքր վերևից դեպի սեղան |
| 5 | Lens perspective | 50mm, ծանծաղ DOF (T2 զգացողություն), կլոր bokeh |
| 6 | Subject | Ամանորյա fine-dining սեղան, hero ափսեից գոլորշի |
| 7 | Architectural details | Մուգ ընկույզի պատեր, վարդագույն տուֆի կամար, արույրե sconce-ներ, կոնյակագույն կաշվե աթոռներ |
| 8 | Lighting setup | Հիմնականը մոմերն են (2700K), sconce-ներ (3000K), շատ թույլ վերին լույս. բյուրեղի մեջ բոցերի արտացոլանքներ |
| 9 | Material details | Ծանր սպիտակ սփռոց բնական ծալքերով, ճենապակի բարակ ոսկե եզրով, բյուրեղ, արծաթ, նռներ (մի քանիսը կիսված, հատիկները փայլում են), եղևնու ճյուղեր |
| 10 | Color palette | Սփռոց `#EFE8DC`, գինի `#5E0F1A`, նուռ `#8E1F2A`, ընկույզ `#3A2618`, արույր `#B08D57`, ստվեր `#14100C` |
| 11 | Realism requirements | Ոչ մի մարդ, ձեռք, դեմք. ուտելիքը իրական է (ոչ թե պլաստիկ). ափսեները առանց նախշի/տեքստի |
| 12 | Consistency locks | Ներքին look-ը (REF_05), նռան մոտիվը |

**13. Full prompt** (attach `REF_05_INT_LOBBY_WIDE_APPROVED` as style reference)
```
Match the warm lighting, color grade and film grain of the attached image; do not copy its architecture or composition.

Vertical 9:16 photograph, a still from a premium cinematic campaign for a fine-dining restaurant. An intimate dining room at night during the New Year season, seen along a long table set for six, from a seated eye level of 1.2 meters, slightly looking down onto the table, 50mm lens, shallow depth of field with round soft bokeh.

The table is dressed in a heavy white linen cloth with natural folds. In the lower third, left of center, a white porcelain plate with a very thin gold rim holds a finely plated dish of slow-roasted lamb with a glossy pomegranate glaze and fresh herbs; a thin, delicate wisp of steam rises from it. Around it: crystal wine glasses holding deep pomegranate-red wine, polished silver cutlery, tall slim candles in brushed-brass holders and small candles in glass votives, a centerpiece of whole and halved pomegranates with glistening seeds and a few fir sprigs. Behind, out of focus: dark walnut wall paneling, an arched niche of rose-colored tuff stone, warm brass wall sconces and cognac leather chairs.

Lighting: the candles are the main source, 2700K, low and warm, with small flame reflections in the crystal and the silver; the sconces add a soft 3000K fill; deep warm shadows that keep detail.

Photorealistic food and materials, natural imperfections, restrained saturation, soft highlight roll-off, fine 35mm film grain. No people, no hands. All surfaces are plain and unmarked, with no lettering, patterns with text, or logos.
```

---

## 4. ՈՍԿԵՐՉՈՒԹՅՈՒՆ (գեներացնել չորրորդը)

### REF_09 — EXT_COURTYARD_DOOR

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_09_EXT_COURTYARD_DOOR` |
| 2 | Purpose | V05-ի first frame. երրորդ «սովորական» մուտք |
| 3 | Composition | 9:16, ուղիղ դիմացից. դուռը կենտրոնից մի փոքր աջ, նեղ բակի տուֆե պատեր երկու կողմից perspective-ով |
| 4 | Camera position | 1.45 մ, դռնից ~2.5 մ, level |
| 5 | Lens perspective | 35mm |
| 6 | Subject | Հին փայտե դուռ, խամրած մոխրա-կապույտ ներկով, փակ, եզրերից և շեմի տակից տաք լույսի բարակ գծեր |
| 7 | Architectural details | Հին Երևանի նեղ բակ, տուֆե պատեր, երկաթե փոքր բռնակ (աջում), երկու քարե աստիճան, ձյուն շեմին |
| 8 | Lighting setup | Նույն արտաքին look-ը. լույսի գծերը դռան շուրջ |
| 9 | Material details | Փայտի ճաքճքած ներկ, փայտի մանրաթել, սև երկաթ, տուֆ |
| 10 | Color palette | Արտաքին palette + դուռ `#4E6470` |
| 11 | Realism requirements | Ոչ մի ցուցանակ, համար, գրաֆիտի. դուռը ամուր է, ծխնիները ձախում |
| 12 | Consistency locks | Արտաքին look, ծխնիների կողմը (ձախ), բացման ուղղությունը (դեպի ներս) |

**13. Full prompt** (attach `REF_01_EXT_DOOR_AJAR_APPROVED` as style reference)
```
Match the lighting, color grade, night atmosphere and film grain of the attached image exactly; do not copy its door or composition.

Vertical 9:16 photograph, a still from a premium cinematic commercial. Winter night in a narrow old courtyard in central Yerevan, walls of rough rose-grey volcanic tuff stone on both sides receding in perspective. A straight-on view, camera 1.45 meters high and about 2.5 meters away, 35mm lens, level horizon. Slightly right of center stands an old single-leaf wooden door with faded, cracked grey-blue paint showing the wood grain beneath, a small black iron handle on its right side, hinged on its left, set in a simple stone frame above two worn stone steps with fresh snow. The door is closed, but thin lines of warm golden 3000K light glow along its right edge and beneath it, spilling a faint warm line onto the snow.

Cold blue-grey night ambience, a dim orange sodium rim from the upper left, a thin haze, the air still and clear. Photorealistic, restrained contrast, fine 35mm film grain. All surfaces are plain and unmarked, with no lettering, numbers, signage or logos anywhere in the frame.
```

---

### REF_10 — INT_JEWELRY_HERO

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_10_INT_JEWELRY_HERO` |
| 2 | Purpose | V06-ի first frame, ապրանքի master (REF_13-ի աղբյուր) |
| 3 | Composition | 9:16. մատանին սև թավշե պատվանդանի վրա, կենտրոնում. քարը մոտավորապես (540, 760) կետում. պատվանդանի վերին եզրը ~55% բարձրության վրա, ֆոնը մութ ուղղահայաց լույսի գրադիենտով |
| 4 | Camera position | Մատանու մակարդակից ~10° վերևից, ~40 սմ հեռավորություն |
| 5 | Lens perspective | 85mm (macro-ի մոտ), ծանծաղ DOF. քարը և մագիլները սուր, օղակի հետևի մասը թեթևակի փափուկ |
| 6 | Subject | Մեկ 18k դեղին ոսկե մատանի, օվալաձև նռնաքարով |
| 7 | Architectural details | Ածխագույն ատելյե, ծխագույն ապակե ցուցափեղկի պատ ֆոնում |
| 8 | Lighting setup | Վերևից մեծ softbox 3200K (օղակի վրա երկար փափուկ արտացոլանք), հետևից-ձախից փոքր spot (քարի ներքին փայլ), սև flag-եր (մաքուր սև արտացոլանքներ ոսկու մեջ) |
| 9 | Material details | Փայլեցված ոսկի իրական արտացոլանքներով (softbox, սև flag-եր), նռնաքար՝ ներքին խորությամբ և fire-ով, սև թավիշ՝ տեսանելի մազիկներով |
| 10 | Color palette | Ոսկի `#C9A25A` (բնական, ոչ թե կիտրոնագույն), նռնաքար `#7A0F1E`–`#B3202E`, թավիշ `#0D0C0D`, ֆոն `#1A1614` |
| 11 | Realism requirements | Ոչ մի լոգո, դրոշմ, փորագրություն. մատանու համաչափությունը ճիշտ է, մագիլները հավասար. ոչ մի ձեռք |
| 12 | Consistency locks | Մատանու դիզայնը (4 մագիլ, օվալ քար), գույները, լույսի սխեման (REF_13-ի և S05c-ի համար) |

**13. Full prompt** (attach `REF_05_INT_LOBBY_WIDE_APPROVED` as style reference)
```
Match the warm color grade and film grain of the attached image; do not copy its architecture or composition.

Vertical 9:16 photograph, a still from a premium cinematic jewelry campaign. A single ring rests upright on a square plinth covered in black velvet in a dark, quiet jewelry atelier. Camera about 40 centimeters away, about 10 degrees above the ring, 85mm close-focus lens, shallow depth of field: the stone and prongs are crisp, the back of the band falls gently soft.

The ring: a polished 18k yellow gold band with a classic four-prong setting holding an oval deep pomegranate-red garnet about 10 by 8 millimeters. The stone sits at the horizontal center of the frame, slightly above the vertical center, about 40 percent from the top, with a small bright catchlight on its table facet. The velvet shows its fine pile and absorbs the light. Behind, out of focus: a dark smoked-glass display wall with a soft vertical gradient of warm light, charcoal shadows.

Lighting: a large 3200K softbox from above creates one long soft reflection along the gold band; a small hard spotlight from behind and to the left makes the garnet glow from within with deep red fire; black flags keep clean dark reflections in the metal.

Photorealistic, real precious-metal reflections, natural warm gold rather than lemon yellow, restrained saturation, soft highlight roll-off, fine film grain. No hands. No logos, engravings, hallmarks or lettering anywhere.
```

---

## 5. PEAK INSERTS (գեներացնել վերջում)

> Բոլոր չորս insert-ներում **ամենապայծառ կլոր փայլը** գտնվում է նույն կետում՝ կադրի կենտրոնում հորիզոնականով և վերևից ~40% (x = 540, y = 760 @ 1080×1920)։ Սա match cut-ի հիմքն է։

### REF_11 — INS_CHANDELIER_CRYSTAL

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_11_INS_CHANDELIER_CRYSTAL` |
| 2 | Purpose | V07-ի first frame (S05a) |
| 3 | Composition | Macro. մեկ բյուրեղե prism-ակախիչ կենտրոնում, դրա specular կետը anchor-ում. ֆոնում ջահի այլ բյուրեղների տաք bokeh |
| 4 | Camera position | Ակախիչի մակարդակին, ~25 սմ |
| 5 | Lens perspective | 100mm macro, շատ ծանծաղ DOF |
| 6 | Subject | Ջահի բյուրեղե prism |
| 7 | Architectural details | Ջահի արույրե շրջանակի մաս, ֆոնը՝ coffered առաստաղի տաք մութ գրադիենտ |
| 8 | Lighting setup | Ջահի լամպեր 2700K. բյուրեղում բեկում և թույլ սպեկտրալ եզրեր |
| 9 | Material details | Կտրված բյուրեղ՝ սուր նիստերով, ներքին արտացոլանքներով |
| 10 | Color palette | Ներքին palette, սպիտակ-ոսկե highlight-ներ, շատ թույլ ծիածանային եզրեր |
| 11 | Realism requirements | Ֆիզիկապես ճիշտ բեկում, ոչ մի «կախարդական» փայլ |
| 12 | Consistency locks | Ջահի ոճը REF_05-ից, anchor կետ |

**13. Full prompt** (attach `REF_05_INT_LOBBY_WIDE_APPROVED`)
```
Use the attached image as the reference for the chandelier's style, the warm light and the color grade.

Vertical 9:16 macro photograph, a detail shot from a premium hotel commercial. A single cut-crystal prism pendant hanging from the large tiered chandelier, photographed at its own height from about 25 centimeters with a 100mm macro lens, very shallow depth of field. The pendant hangs in the center of the frame; its brightest round specular highlight sits exactly at the horizontal center, about 40 percent from the top of the frame. The crisp facets show physically accurate refraction, internal reflections and a faint spectral fringe at the edges. Behind it, the other crystals and warm 2700K bulbs of the chandelier dissolve into soft round golden bokeh against the dark warm ceiling. A short section of the brushed-brass chandelier frame is visible at the top, out of focus.

Photorealistic, restrained, soft highlight roll-off, fine film grain. No lettering or logos.
```

---

### REF_12 — INS_CANDLE_GLASS

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_12_INS_CANDLE_GLASS` |
| 2 | Purpose | V08-ի first frame (S05b) |
| 3 | Composition | Macro. բյուրեղե գինու բաժակի եզրը կադրի ներքևի կեսում, դրա հետևում մոմի բոցի կլոր bokeh-ը anchor-ում |
| 4 | Camera position | Բաժակի եզրի մակարդակից մի փոքր վերև, ~30 սմ |
| 5 | Lens perspective | 100mm macro, focus-ը բաժակի եզրին |
| 6 | Subject | Բյուրեղե բաժակ նռնագույն գինով, մոմի բոց հետևում |
| 7 | Architectural details | REF_08-ի սեղանը՝ սպիտակ սփռոց, ֆոնում ընկույզ |
| 8 | Lighting setup | Մոմ 2700K. գինու մեջ կարմիր լույսի անցում |
| 9 | Material details | Բարակ բյուրեղ (եզրին բարակ փայլի գիծ), գինու մակերես, ամբողջական բոց |
| 10 | Color palette | `#5E0F1A` գինի, `#FFC27A` բոց, սփռոց `#EFE8DC` |
| 11 | Realism requirements | Բաժակի ձևը ճիշտ է, գինու մակարդակը հորիզոնական |
| 12 | Consistency locks | REF_08-ի սպասքը և լույսը, anchor կետ |

**13. Full prompt** (attach `REF_08_INT_RESTAURANT_TABLE_APPROVED`)
```
Use the attached image as the reference for the table setting, glassware, candles and color grade.

Vertical 9:16 macro photograph, a detail shot from a premium restaurant commercial. The thin rim of a crystal wine glass filled with deep pomegranate-red wine crosses the lower half of the frame, in sharp focus, a fine bright line of light along the rim. Behind it, a candle flame is defocused into one large, soft, round golden bokeh disc located exactly at the horizontal center of the frame, about 40 percent from the top. Candlelight passes through the wine and casts a warm red glow on the white linen below. The background falls into dark walnut and warm shadow. 100mm macro lens, camera about 30 centimeters away, slightly above the rim.

Photorealistic glass and liquid, soft highlight roll-off, fine film grain. No people, no hands, no lettering or logos.
```

---

### REF_13 — INS_GARNET_MACRO (REF_10-ի հիման վրա)

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_13_INS_GARNET_MACRO` |
| 2 | Purpose | V09-ի first frame (S05c) |
| 3 | Composition | Extreme macro. նռնաքարը լցնում է կադրի կենտրոնը, catchlight-ը anchor-ում, մագիլներից երկուսը տեսանելի |
| 4 | Camera position | Քարի դիմաց, ~8 սմ |
| 5 | Lens perspective | 100mm macro 1:1, շատ ծանծաղ DOF |
| 6 | Subject | REF_10-ի նույն նռնաքարը |
| 7 | Architectural details | — |
| 8 | Lighting setup | REF_10-ի նույն սխեման. քարը ներսից փայլում է |
| 9 | Material details | Նիստերի սուր եզրեր, ներքին բնական ներառումներ (մանր), ոսկու մագիլներ |
| 10 | Color palette | `#7A0F1E`–`#B3202E`, ոսկի `#C9A25A` |
| 11 | Realism requirements | Իրական քարի խորություն, ոչ թե կարմիր ապակի կամ պլաստիկ |
| 12 | Consistency locks | Քարի ձևը, գույնը, մագիլները REF_10-ից |

**13. Full prompt** (attach `REF_10_INT_JEWELRY_HERO_APPROVED`)
```
Use the attached image as the exact reference for the ring, its oval garnet, its four gold prongs, the lighting and the color grade.

Vertical 9:16 extreme macro photograph, 100mm macro lens at about 1:1 magnification, camera about 8 centimeters from the stone. The same oval deep pomegranate-red garnet fills the center of the frame, two polished 18k gold prongs visible holding it. Its brightest small round catchlight sits exactly at the horizontal center, about 40 percent from the top of the frame. The stone glows from within with deep red fire, its facet edges crisp, with tiny natural inclusions that prove it is a real gemstone. Very shallow depth of field; the gold band and the black velvet fall into soft darkness.

Photorealistic, real gemstone depth rather than red glass, restrained saturation, fine film grain. No engravings, hallmarks, lettering or logos.
```

---

### REF_14 — INS_MARBLE_REFLECTION

| # | Դաշտ | Բովանդակություն |
|---|---|---|
| 1 | Asset ID | `REF_14_INS_MARBLE_REFLECTION` |
| 2 | Purpose | V10-ի first frame (S05d). վերադարձ լոբբի (S06A-ից առաջ) |
| 3 | Composition | Ցածր անկյուն մարմարե հատակի վրա. մարմարի երակները foreground-ում սուր, դրանցում տոնածառի լույսերի արտացոլանքը կլոր bokeh-ներով, ամենապայծառը anchor-ում |
| 4 | Camera position | Հատակից ~10 սմ բարձրության վրա, նայում է լոբբիի խորքը |
| 5 | Lens perspective | 100mm macro, focus-ը մոտակա երակի վրա |
| 6 | Subject | Փայլեցված մարմար և դրա մեջ տոնածառի ու ջահի արտացոլանքը |
| 7 | Architectural details | REF_05-ի լոբբին, ամբողջովին bokeh |
| 8 | Lighting setup | REF_05 |
| 9 | Material details | Մարմարի իրական երակներ, փայլեցման մանր անհարթություններ, արտացոլանքը թեթևակի աղավաղված (ոչ թե հայելի) |
| 10 | Color palette | Փղոսկր, ոսկե bokeh, նռան կարմիր կետեր |
| 11 | Realism requirements | Արտացոլանքը ֆիզիկապես ճիշտ է՝ շրջված, մարմարի փայլի համապատասխան |
| 12 | Consistency locks | REF_05-ի մարմարը, տոնածառի գույները, anchor կետ |

**13. Full prompt** (attach `REF_05_INT_LOBBY_WIDE_APPROVED`)
```
Use the attached image as the exact reference for the marble floor, the fir tree's lights and ornaments, the chandelier and the color grade.

Vertical 9:16 macro photograph from a premium hotel commercial. The camera rests about 10 centimeters above the polished warm-white Calacatta-style marble floor of the same lobby, looking along the floor toward the lit fir tree, 100mm macro lens. The nearest marble veining in the lower part of the frame is in crisp focus. In the glossy surface, the warm-white lights and the champagne-gold and pomegranate-red ornaments of the fir tree are reflected as soft round bokeh, slightly softened by the natural micro-texture of the polish; the brightest round bokeh sits exactly at the horizontal center, about 40 percent from the top of the frame. Above the floor line, the lobby dissolves into warm golden blur.

Photorealistic, a physically correct mirrored reflection, soft highlight roll-off, fine film grain. No people, no lettering or logos.
```

---

## 6. Hook B / Hook C պատկերներ

- **Hook B**՝ նոր պատկեր չի պահանջվում (օգտագործվում են REF_05, REF_04, REF_02, REF_01-ը)։ Optional V12-ի համար օգտագործվում են նույն REF_05 → REF_04-ը։
- **Hook C**՝ նոր պատկեր չի պահանջվում (REF_01-ը + տեքստ post-ում)։

## 7. Հաստատման կարգ

| Հերթականություն | Asset | Կախված է |
|---|---|---|
| 1 | REF_01 | — |
| 2 | REF_02, REF_03 | REF_01 |
| 3 | REF_05 | — (կարելի է զուգահեռ REF_01-ի հետ) |
| 4 | REF_04 | REF_05, REF_01 |
| 5 | REF_06 → REF_07 | REF_01 |
| 6 | REF_08 | REF_05 |
| 7 | REF_09 | REF_01 |
| 8 | REF_10 | REF_05 |
| 9 | REF_11, REF_14 | REF_05 |
| 10 | REF_12 | REF_08 |
| 11 | REF_13 | REF_10 |

Յուրաքանչյուր պատկերի QC-ն՝ `09_QUALITY_CONTROL_CHECKLIST.md`, Gate 1–2 և Gate 5–6։
