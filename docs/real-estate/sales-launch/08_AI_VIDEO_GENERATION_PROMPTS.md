# 08. AI Video Generation Prompts — B-roll prompt-ներ

**Ինչի համար.** մթնոլորտային B-roll կադրեր (մարդիկ, գրասենյակ, քաղաք, աբստրակտ անցումներ) Google Flow / Veo, Runway, Kling, Sora կամ նմանատիպ գործիքների համար։

**Ինչի համար ՈՉ.**
- ❌ Հավելվածի ինտերֆեյս, էկրաններ, աղյուսակներ, գրաֆիկներ։ Դրանք **միշտ** ձայնագրվում են իրական հավելվածից (`07`)։
- ❌ Լոգո, տեքստ, թվեր կադրի մեջ։ Լոգոն և տեքստը ավելացվում են մոնտաժում։
- ❌ Իրական մարդկանց, մրցակիցների բրենդների, ճանաչելի գործակալությունների պատկերներ։

Prompt-ները անգլերեն են, որովհետև գործիքներն այդպես ավելի կայուն են աշխատում։ Բացատրությունները հայերեն են։

---

## 0. Ընդհանուր արտ-դիրեկցիա (ավելացրեք յուրաքանչյուր prompt-ի վերջում)

**STYLE BLOCK** (copy):
```
Cinematic, premium SaaS commercial look. Color palette: deep black and charcoal (#0d0e10, #141518), warm neutral skin tones, a single restrained accent of warm orange light (#f2651c) — used sparingly, never dominant. Soft directional key light, gentle contrast, subtle film grain, shallow depth of field, anamorphic-style bokeh. Calm, controlled, confident mood. Realistic, natural people, contemporary business clothing. Modern Yerevan, Armenia setting where architecture is visible (pink and grey tuff stone, contemporary glass). No visible text, no logos, no readable screens.
```

**NEGATIVE BLOCK** (copy, եթե գործիքն ունի negative prompt դաշտ, հակառակ դեպքում ավելացրեք «Avoid: …»).
```
text, letters, words, captions, subtitles, watermark, logo, brand names, readable screen content, user interface, charts, numbers, distorted hands, extra fingers, warped faces, plastic skin, oversaturated colors, neon cyberpunk, blue-purple tech glow, stock-photo smiles at camera, cartoon, 3D render look, fast shaky camera, flicker, morphing objects
```

**Կանոններ.**
- Յուրաքանչյուր կադր՝ 5–8 վ (գեներացրեք 8 վ, մոնտաժում կկրճատենք)։
- Էկրաններն ու հեռախոսները **շրջված են տեսախցիկից** կամ մշուշոտ են։
- Գեներացրեք 2–4 տարբերակ, ընտրեք ամենաբնականը (ձեռքեր, դեմքեր)։
- Նույն կերպարի համար (օր.՝ ղեկավարը) օգտագործեք **նույն reference still-ը** բոլոր կադրերում։ Թիմի AI դիմանկարները կան `apps/revenue-desk/public/images/team/`-ում։ Կարող եք օգտագործել դրանցից մեկը կամ գեներացնել նորը և պահել `video-assets/references/`-ում։

---

## A. Հիմնական դեմո տեսանյութ — 16:9 (1920×1080)

### D-S01a · Խնդիր. ցրված հաղորդագրություններ
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 1 (0–10 վ) |
| Տևողություն | 4 վ (գեներացնել 6–8) |
| Նպատակ | Ցույց տալ, որ հաճախորդների մասին տեղեկությունը ցրված է հեռախոսներում |
| Ռեֆերենս | Ոչ |
| Ֆայլ | `ai-generated/demo-16x9/D-S01a-phone-chaos.mp4` |

**Prompt.**
```
Close-up of a smartphone lying face-up on a dark wooden office desk at night, the screen glowing softly and repeatedly lighting up with incoming message notifications (screen content blurred and unreadable). A second phone vibrates next to it. Beside them: a coffee cup, scattered printed papers with illegible tables, yellow sticky notes. Warm orange desk lamp light from the left, the rest of the room in deep charcoal shadow.
[STYLE BLOCK]
```
- **Տեսախցիկ.** դանդաղ push-in (dolly) դեպի հեռախոսները, ցածր անկյուն։
- **Լույս.** մեկ տաք լամպ, մնացածը մութ։
- **Անցում.** hard cut → D-S01b։

### D-S01b · Խնդիր. գործակալը, աղյուսակները, խառնաշփոթը
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 1 |
| Տևողություն | 3 վ |
| Նպատակ | Excel/թղթեր/զանգեր. գործակալը ծանրաբեռնված է |
| Ռեֆերենս | Ըստ ցանկության (գործակալի դիմանկար) |
| Ֆայլ | `ai-generated/demo-16x9/D-S01b-agent-overload.mp4` |

**Prompt.**
```
A real estate agent in her early thirties, dark hair, navy blazer, sits at a cluttered desk in a modern office at dusk, holding a phone to her ear while flipping through printed spreadsheet pages with her other hand. A laptop is open but turned away from the camera. She looks focused and slightly tired. Behind her, large windows show city lights and pink tuff stone buildings of Yerevan out of focus.
[STYLE BLOCK]
```
- **Տեսախցիկ.** կողքից, դանդաղ ձախից աջ slide, 50 մմ, ծանծաղ խորություն։
- **Անցում.** hard cut → D-S01c։

### D-S01c · Խնդիր. «գործակալը հեռանում է»
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 1 (վերջ) |
| Տևողություն | 3 վ |
| Նպատակ | Գիտելիքը հեռանում է գործակալի հետ (ձայնը. «ամբողջական պատկերը՝ ոչ մի տեղ») |
| Ռեֆերենս | Ոչ |
| Ֆայլ | `ai-generated/demo-16x9/D-S01c-empty-desk.mp4` |

**Prompt.**
```
An empty office desk at night after work: the chair is pushed back, a single phone charger cable lies unplugged on the desk, a few loose papers. Soft orange light from a distant lamp, the rest falls into charcoal darkness. The room feels quiet and slightly unresolved.
[STYLE BLOCK]
```
- **Տեսախցիկ.** անշարժ, շատ դանդաղ pull-back։
- **Անցում.** դեպի սև (8 կադր) → T01 լույսի շերտ → սցենա 2։

### D-S02 · Brand intro ֆոն
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 2 (10–18 վ), լոգոյի տակ |
| Տևողություն | 4 վ |
| Նպատակ | Մաքուր, պրեմիում ֆոն, որի վրա մոնտաժում կհայտնվի լոգոն |
| Ռեֆերենս | Ոչ |
| Ֆայլ | `ai-generated/demo-16x9/D-S02-brand-backdrop.mp4` |

**Prompt.**
```
Abstract minimal background: deep black and charcoal space with a soft, slowly rising beam of warm orange light that draws a clean upward diagonal line, leaving a faint glow. Subtle volumetric haze, very slow motion, lots of empty negative space in the center for a logo to be placed later. Elegant, calm, premium.
[STYLE BLOCK]
```
- **Տեսախցիկ.** անշարժ։
- **Անցում.** լոգոյի հայտնվելուց հետո՝ cross-dissolve դեպի վահանակի ձայնագրությունը։
- **Նշում.** Եթե արդյունքը չի ստացվում, կարելի է օգտագործել Remotion-ի պատրաստի մուգ ֆոնը (`video-project`), AI պետք չէ։

### D-S03 · B-roll. գործակալը աշխատում է կազմակերպված
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 3 (18–32 վ), 2–3 վ ներդիր հաճախորդի էկրանից առաջ |
| Տևողություն | 3 վ |
| Նպատակ | Հակադրություն սցենա 1-ի հետ. նույն մարդը, հանգիստ ու կազմակերպված |
| Ռեֆերենս | **Այո**՝ նույն գործակալը, ինչ D-S01b-ում |
| Ֆայլ | `ai-generated/demo-16x9/D-S03-agent-calm.mp4` |

**Prompt.**
```
The same real estate agent (early thirties, dark hair, navy blazer) at a tidy, minimal desk in a bright modern office in the morning, calmly working on a laptop that faces away from the camera, then glances at her phone and smiles slightly, relaxed and in control. Clean desk, one plant, soft daylight with a warm accent from the window.
[STYLE BLOCK]
```
- **Տեսախցիկ.** դանդաղ arc 15°, 85 մմ։
- **Անցում.** match cut → հաճախորդի ցուցակի ձայնագրություն։

### D-S04 · B-roll. բնակարան / գույք
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 4 (32–47 վ), 2–3 վ գույքի էկրանից առաջ կամ հետո |
| Տևողություն | 3 վ |
| Նպատակ | Գույքի զգացողություն՝ ինտերֆեյսում գույքի քարտի կողքին |
| Ռեֆերենս | Ըստ ցանկության. `apps/revenue-desk/public/images/properties/` դեմո լուսանկարներից մեկը, որ ոճը համընկնի |
| Ֆայլ | `ai-generated/demo-16x9/D-S04-apartment.mp4` |

**Prompt.**
```
Slow cinematic walkthrough of a bright, modern two-bedroom apartment in Yerevan: light oak floor, neutral furniture, large window with a soft view of the city and distant mountains in late afternoon sun. Warm golden light with one orange accent from a lamp. Empty, clean, aspirational but realistic, not luxury-palace.
[STYLE BLOCK]
```
- **Տեսախցիկ.** gimbal push-in միջանցքից դեպի պատուհանը։
- **Անցում.** cross-dissolve → համապատասխան գույքերի բաժինը։

### D-S05 · B-roll. դիտում
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 5 (47–61 վ) |
| Տևողություն | 3 վ |
| Նպատակ | Իրական դիտում. գործակալը և հաճախորդը բնակարանում |
| Ռեֆերենս | **Այո**՝ գործակալը նույնն է |
| Ֆայլ | `ai-generated/demo-16x9/D-S05-viewing.mp4` |

**Prompt.**
```
The same real estate agent shows an apartment to a couple in their late thirties. They walk through the living room; the agent gestures toward the window, the couple looks around, interested and calm. Natural, unposed, nobody looks at the camera. Afternoon light, warm tones.
[STYLE BLOCK]
```
- **Տեսախցիկ.** ձեռքով, շատ կայուն, դանդաղ հետևում է նրանց թիկունքից։
- **Անցում.** hard cut → օրացույցի ձայնագրություն։

### D-S06 · B-roll. ղեկավարը տեսնում է ամբողջ պատկերը
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 6 (61–76 վ) |
| Տևողություն | 3 վ |
| Նպատակ | Սեփականատերը վստահ է, տեսնում է թիմի աշխատանքը |
| Ռեֆերենս | **Այո**՝ ղեկավարի կերպար (նույնը Reel-ում) |
| Ֆայլ | `ai-generated/demo-16x9/D-S06-owner.mp4` |

**Prompt.**
```
An agency owner in his mid-forties, short greying hair, dark sweater over a collared shirt, stands in a glass-walled office looking at a large monitor that faces away from the camera. He nods slightly, calm and satisfied, holding a cup of coffee. Behind him, through the glass, a small team works at their desks, softly out of focus. Evening light, warm orange accent from a desk lamp, charcoal shadows.
[STYLE BLOCK]
```
- **Տեսախցիկ.** դանդաղ push-in մոնիտորի հետևից դեպի դեմքը։
- **Անցում.** cross-dissolve → վերլուծության ձայնագրություն։

### D-S07 · Եզրափակիչ ֆոն
| | |
|---|---|
| Տեսանյութ | Դեմո 16:9 · սցենա 7 (76–90 վ) |
| Տևողություն | 6 վ |
| Նպատակ | Քաղաքը երեկոյան. ֆոն CTA-ի և լոգոյի տակ |
| Ռեֆերենս | Ոչ |
| Ֆայլ | `ai-generated/demo-16x9/D-S07-city-dusk.mp4` |

**Prompt.**
```
Wide aerial view of Yerevan at blue hour: warm city lights turning on, pink tuff stone buildings, Mount Ararat faintly visible on the horizon. Very slow forward drift. The upper and central part of the frame stays calm and darker, suitable for overlay text. Restrained warm orange highlights in windows, deep charcoal sky.
[STYLE BLOCK]
```
- **Տեսախցիկ.** դրոն, շատ դանդաղ առաջ։
- **Անցում.** մոնտաժում 50% մգեցում + լոգո + CTA → դեպի սև։

---

## B. Instagram Reel — 9:16 (1080×1920)

Կոմպոզիցիա. գլխավոր առարկան կենտրոնում, վերևում և ներքևում **250 px ազատ** (Instagram-ի ինտերֆեյսի և ենթագրերի համար)։ Ավելացրեք prompt-ին. `Vertical 9:16 composition, subject centered, keep top and bottom 15% free of important detail.`

### R-S01 · Hook. գործակալը հեռանում է
| | |
|---|---|
| Տեսանյութ | Reel · 0–4 վ (hook-ի տեքստի տակ) |
| Տևողություն | 4 վ |
| Նպատակ | «Եթե ձեր լավագույն գործակալը վաղը հեռանա…». տեսողական լարվածություն |
| Ռեֆերենս | Ըստ ցանկության |
| Ֆայլ | `ai-generated/reel-9x16/R-S01-agent-leaves.mp4` |

**Prompt.**
```
Vertical 9:16. A young male real estate agent in a dark jacket walks away from the camera down a dim office corridor at night, holding his phone in his hand, its screen glowing softly (unreadable). He pushes open a glass door at the end, warm orange light from outside spills in. Moody, cinematic, slightly tense.
[STYLE BLOCK]
```
- **Տեսախցիկ.** անշարժ, կենտրոնական պերսպեկտիվ, նա փոքրանում է կադրում։
- **Անցում.** hard cut ձայնային շեշտի վրա → R-S02։

### R-S02 · Խնդիր. հաճախորդները հեռախոսում
| | |
|---|---|
| Տեսանյութ | Reel · 4–10 վ |
| Տևողություն | 3 + 3 վ (երկու կադր) |
| Ֆայլեր | `ai-generated/reel-9x16/R-S02a-phone-hand.mp4`, `R-S02b-papers.mp4` |
| Ռեֆերենս | Ոչ |

**Prompt R-S02a.**
```
Vertical 9:16 extreme close-up of a hand scrolling quickly through a long list of chats on a smartphone; the screen is heavily blurred so no text is readable, only the rhythm of glowing rows. Dark background, warm orange rim light on the fingers.
[STYLE BLOCK]
```
**Prompt R-S02b.**
```
Vertical 9:16 top-down shot of a desk covered in printed spreadsheets, sticky notes and a notebook with illegible handwritten phone numbers; a hand drops another printed page on top. Charcoal desk, warm lamp light.
[STYLE BLOCK]
```
- **Տեսախցիկ.** a. մակրո, անշարժ · b. top-down, թեթև պտույտ։
- **Անցում.** whip pan / blur → T02 նարնջագույն գիծ → հավելվածի ձայնագրություն։

### R-S03 · Լուծում. ղեկավարը բացում է նոութբուքը
| | |
|---|---|
| Տեսանյութ | Reel · ~10–12 վ, մինչև UI կադրերը |
| Տևողություն | 2 վ |
| Ռեֆերենս | **Այո**՝ նույն ղեկավարը, ինչ D-S06-ում |
| Ֆայլ | `ai-generated/reel-9x16/R-S03-owner-laptop.mp4` |

**Prompt.**
```
Vertical 9:16. The agency owner (mid-forties, short greying hair, dark sweater) opens a laptop on a clean desk in the morning; the screen faces away from camera and casts a soft light on his calm face. Bright, tidy office, warm accent light.
[STYLE BLOCK]
```
- **Անցում.** match cut → մոբայլ վահանակի ձայնագրություն։

### R-S04 · CTA ֆոն
| | |
|---|---|
| Տեսանյութ | Reel · 23–32 վ |
| Տևողություն | 6 վ |
| Ֆայլ | `ai-generated/reel-9x16/R-S04-cta-backdrop.mp4` |
| Ռեֆերենս | Ոչ |

**Prompt.**
```
Vertical 9:16 abstract background: deep charcoal space with a soft warm-orange glow slowly breathing in the lower third and a faint diagonal light line rising upward. Very slow motion, lots of empty space in the center for text. Minimal, premium.
[STYLE BLOCK]
```
- **Նշում.** Remotion-ում կա նաև պատրաստի CTA ֆոն. AI-ն ընտրովի է։

### Story տարբերակ (9:16, 15 վ)
Օգտագործեք R-S01 (4 վ) + մոբայլ UI (6 վ) + R-S04 (5 վ)։ Նոր գեներացիա պետք չէ։

---

## C. Անցումներ (16:9 և 9:16)

Գեներացրեք յուրաքանչյուրը **երկու ձևաչափով**՝ ավելացնելով `Horizontal 16:9` կամ `Vertical 9:16`։

| ID | Ֆայլ | Տևողություն | Prompt |
|---|---|---|---|
| T01 | `ai-generated/transitions/T01-light-sweep-{16x9,9x16}.mp4` | 1.5 վ | `A single soft beam of warm orange light sweeps quickly from left to right across a pure black frame, leaving a brief glow that fades to black. Smooth, elegant, no particles, no text.` |
| T02 | `ai-generated/transitions/T02-orange-line-{16x9,9x16}.mp4` | 1 վ | `A thin, sharp warm-orange line draws itself diagonally upward across a charcoal frame and then expands to fill the frame with soft light. Minimal motion design look, no text.` |
| T03 | `ai-generated/transitions/T03-glass-blur-{16x9,9x16}.mp4` | 1.5 վ | `Out-of-focus frosted glass panel slides across the frame, revealing warm bokeh city lights behind it on a dark background. Smooth, slow, premium.` |

Negative՝ նույն NEGATIVE BLOCK-ը + `particles explosion, lens flare overload, glitch`։

> Եթե AI անցումները անբնական են ստացվում, Remotion-ի կաղապարում կան պարզ կոդային անցումներ (fade, wipe)։ Դրանք լիովին բավարար են։

---

## D. Ընդունման ստուգաթերթ (յուրաքանչյուր կադր)

- [ ] Կադրում չկա ընթեռնելի տեքստ, լոգո կամ ինտերֆեյս։
- [ ] Ձեռքերն ու դեմքերը բնական են (մատների քանակ, աչքեր)։
- [ ] Գույները՝ մուգ/ածխագույն + սահմանափակ նարնջագույն, առանց կապույտ-մանուշակագույն «tech» փայլի։
- [ ] Կերպարները նույնն են բոլոր կադրերում (գործակալ, ղեկավար)։
- [ ] Շարժումը դանդաղ է և կայուն։
- [ ] Ֆայլի անունը ճիշտ է, և այն պահված է ճիշտ պանակում (`video-assets/README.md`)։
- [ ] Տեսանյութում AI կադրերը **չեն ներկայացվում որպես իրական հաճախորդներ կամ իրական գործակալություն**։
