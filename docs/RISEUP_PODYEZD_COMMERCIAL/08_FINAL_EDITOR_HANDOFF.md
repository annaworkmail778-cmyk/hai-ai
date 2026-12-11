# 08 — FINAL EDITOR HANDOFF
## RISEUP — «Մուտքը» · Մոնտաժի ճշգրիտ սպեցիֆիկացիա

Այս փաստաթուղթը նախատեսված է այն պահի համար, երբ բոլոր clip-երը, ձայնը և brand asset-ները պատրաստ են, և ֆիլմը հավաքվում է (Claude Code-ի կամ մոնտաժողի կողմից)։ Ամեն ինչ նշված է կադրային ճշգրտությամբ։

**Timeline.** 1080×1920, **24.000 fps**, 528 կադր (22.0 վրկ), Rec.709, stereo 48 kHz։
**Timecode.** `SS:FF` (24 կադր/վրկ)։ Կադրի համարը = վրկ × 24 + կադր (0-ից սկսած)։

---

## 1. Asset-ների թղթապանակ (git-ից դուրս)

Մեդիա ֆայլերը **չեն** commit արվում repository-ում։ Պահել տեղական կամ cloud թղթապանակում.

```
RISEUP_PODYEZD_ASSETS/
├── 01_REFERENCES/        REF_01…REF_14 (_APPROVED տարբերակները)
├── 02_VIDEO_SOURCE/      V01…V12 բոլոր ընտրված take-երը, original (չփոփոխված)
├── 03_VIDEO_UPSCALED/    Upscale-ված տարբերակները (առանձին, original-ները պահպանված)
├── 04_AUDIO_VO/          VO1, VO2, VO3A, VO3B (ընտրված take-եր) + VO3_FULL
├── 05_AUDIO_SFX/         SFX_* ֆայլեր
├── 06_AUDIO_MUSIC/       MUS_* + stems
├── 07_BRAND/             riseup-logo-white.svg, riseup-mark-white.svg (repo-ի public/brand/-ից)
├── 08_FONTS/             Noto Sans Armenian (OFL լիցենզիա)
├── 09_GENERATION_LOG/    10_GENERATION_LOG_TEMPLATE-ի լրացված պատճենը
└── 10_EXPORTS/
```

## 2. Source footage-ի գնահատում (upscale-ից ԱՌԱՋ)

Յուրաքանչյուր ընտրված clip-ի համար.

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,bit_rate,pix_fmt,color_primaries,color_transfer -of default=nw=1 V01_S01_DOOR_OPEN_omni12_720p_t01_SEL.mp4
```

| Ստուգում | Pass |
|---|---|
| Resolution | 720×1280 (9:16) կամ 1080×1920 (Flow upscale). եթե 1280×720 է, ուրեմն 16:9 է գեներացվել, **մերժել** |
| Frame rate | Գրանցել (24 / 25 / 30 / այլ). տես բաժին 3 |
| Bitrate | Գրանցել. շատ ցածր bitrate-ը (blocking մութ հատվածներում) նշանակում է՝ upscale-ը կուժեղացնի artifact-ները |
| Visual 100% | Մութ գրադիենտներում banding, «waxy» մակերեսներ, temporal shimmer (մանր դետալների թրթռոց), եզրերի ringing |
| Կադր առ կադր | Մոդելի drift-եր (G բաժինները 05-ում) |

**Upscale-ի որոշում (ոչ թե կուրորեն).**
1. Եթե clip-ը 1080×1920 է (Flow upscale, ճանապարհ A)՝ **upscale չանել**։
2. Եթե 720×1280 է՝ V01-ի վրա համեմատել 2–3 մեթոդ (Flow upscale, եթե հասանելի է, Topaz Video / Resolve Super Scale / այլ) 100%-ով և շարժման մեջ։ Ընտրել այն, որը **չի** ավելացնում waxy textures, oversharpening և shimmer։ Նույն մեթոդը կիրառել բոլոր clip-երի վրա։
3. Եթե ոչ մի upscale ավելի լավ չէ, քան պարզ Lanczos scaling + grain-ը, օգտագործել Lanczos։ Grain-ը թաքցնում է resolution-ի պակասը ավելի բնական, քան AI sharpening-ը։
4. Upscale-ը կատարել **trim-ից հետո** (միայն օգտագործվող հատվածները + 12 կադր handle), **grade-ից և grain-ից առաջ**։

## 3. Frame rate conform

| Source fps | Գործողություն | Ազդեցություն |
|---|---|---|
| 24 | Ոչինչ | — |
| 25 | Interpret as 24 (4% դանդաղ) | Աննկատ |
| 30 | **Interpret as 24** (80% արագություն) բոլոր դանդաղ կադրերի համար (լոբբի, ռեստորան, ոսկերչություն, insert-ներ). դռան կադրերում ստուգել, որ շարժումը դեռ բնական է | Օգտագործվող երկարությունը մեծանում է 25%-ով, շարժումը ավելի «կինեմատոգրաֆիկ» է |
| 30 (եթե 80%-ը շատ դանդաղ է) | `fps=24` (frame drop) | Թեթև cadence-ի անհավասարություն, ստուգել pan-երում |
| 48 / 50 / 60 | `fps=24` (frame drop) կամ interpret, ըստ ցանկալի արագության | — |

Frame blending կամ optical-flow interpolation՝ միայն եթե այլ ելք չկա (AI footage-ում ստեղծում է artifacts)։

---

## 4. Timeline / EDL (կադրային ճշգրտությամբ)

`Rec In`/`Rec Out`՝ timeline-ի կադրեր (ներառյալ)։ Overlap-ը նշված է այնտեղ, որտեղ անցումը պահանջում է երկու clip միաժամանակ։

| # | Կադր | Rec In → Out (TC) | Rec կադրեր | Source | Source in-ի կանոն | Speed | Խմբագրման նշումներ |
|---|---|---|---|---|---|---|---|
| 1 | S01 | 00:00 → 02:07 (0–55) | 56 | V01 | Առաջին կադրը, որտեղ ճեղքը արդեն երևում է, և շարժումը սկսվում է ≤ 3 կադրում | 100% (մինչև 125%, եթե 02:06-ին դուռը < 35°) | Digital push-in 100 → 108%. T1 ramp 01:22 → 02:06. Ձյուն |
| 2 | S02 | 02:08 → 05:11 (56–131) | 76 | V02 | Առաջին կադրը, որտեղ dolly-ն հաստատուն արագությամբ է, իսկ դռան եզրը դեռ երևում է | 100% | T1 decay 02:08 → 02:18. մասնիկներ 02:08 → 03:12. CAP1 |
| 3 | S03A | 05:12 → 06:05 (132–149) | 18 | V03 | Ժալյուզու ամենաարագ շարժման հատվածը | 100–200% | T2 hard cut-ով սկսվում է. T3 wipe 06:00 → 06:06. Ձյուն |
| 4 | S03B | 06:06 → 07:23 (150–191) | 42 | V04 | Գոլորշու լավագույն պահը, lateral slide-ը հաստատուն | 100% | T3-ի ներսում +1 stop → 0 (06:06 → 06:12) |
| 5 | S04A | 08:00 → 08:17 (192–209) | 18 | V05 | Դռան բացվելու սկիզբը. 08:10-ին բացվածքը ≥ 30° | 100–150% | T5 portal key 08:10 → 08:18. Ձյուն |
| 6 | S04B | 08:10 → 10:11 (202–251) | 42 (+8 portal-ում) | V06 | Light sweep-ը պետք է անցնի քարի վրայով ~09:12-ին | 100% | Media-ն սկսվում է 08:10-ին portal-ի ներսում. full frame-ը՝ 08:18-ից |
| 7 | S05a | 10:12 → 11:05 (252–269) | 18 | V07 | Ամենահանգիստ 18 կադրը, փայլը anchor-ում | 100% | Reposition ≤ 105%. flash ±1 կադր |
| 8 | S05b | 11:06 → 11:23 (270–287) | 18 | V08 | Bokeh-ը anchor-ում | 100% | Նույնը |
| 9 | S05c | 12:00 → 12:17 (288–305) | 18 | V09 | Catchlight-ը anchor-ում | 100% | Նույնը |
| 10 | S05d | 12:18 → 13:11 (306–323) | 18 | V10 | Ամենապայծառ bokeh-ը anchor-ում | 100% | Նույնը |
| 11 | S06A | 13:12 → 14:11 (324–347) | 24 | V02 **reversed** | V02-ի source 00:00 → 01:12 (36 կադր), reverse | 150% | T10 hard cut. Music low-pass. T11 wipe 14:06 → 14:12. CAP2 13:15-ից |
| 12 | S06B | 14:06 → 17:17 (342–425) | 60 (+6 wipe-ում +18 fade-ում) | V11 (կամ V01 reversed) | Դուռը ~70°-ից սկսում է փակվել ≤ 6 կադրում. 16:23-ին ճեղքը 2–3 սմ է | 100% (V11) / ըստ անհրաժեշտության (V01 rev.) | Digital pull-out 110 → 100%. Ձյուն (S01-ի seed). Hero line 16:06. T12 fade 17:00 → 17:18 |
| 13 | S07 | 17:00 → 21:23 (408–527) | 120 | Motion graphics | — | — | Տես 07, բաժին 5 |

Նշում S04B-ի համար. clip-ը տեղադրվում է 08:10-ից (կադր 202) portal key-ի տակ, իսկ ամբողջ կադրով երևում է 08:18-ից (կադր 210) մինչև 10:11 (կադր 251)։ Source-ից անհրաժեշտ է 50 կադր։

**Handle-ներ.** Յուրաքանչյուր source clip-ից պահել ±12 կադր handle (եթե հասանելի է)։ S06B-ի համար պահանջվում է նվազագույնը 84 կադր source։

## 5. Անցումների դասավորություն

| Անցում | TC | Մանրամասն |
|---|---|---|
| T1 Light burst | 01:22 → 02:18 (peak 02:06, switch 02:08) | 07, T1 |
| T2 Smash cut | 05:12 | 07, T2 |
| T3 Rising wipe | 06:00 → 06:06 | 07, T3 |
| T4 Motion cut | 08:00 | 07, T4 |
| T5 Portal key | 08:10 → 08:18 | 07, T5 |
| T6–T9 Match cuts | 10:12, 11:06, 12:00, 12:18 | 07, T6–T9 |
| T10 Reversal cut | 13:12 | 07, T10 |
| T11 Door-edge wipe | 14:06 → 14:12 | 07, T11 |
| T12 Seam to black | 17:00 → 17:18 | 07, T12 |

## 6. Ձայնի sync

| Տարր | TC | Կանոն |
|---|---|---|
| VO1 | 02:15 → 05:03 | Առաջին վանկը 02:15-ին (±2 կադր) |
| VO2 | 13:15 → 15:22 | «Բայց»-ը 13:15-ին. «մուտքը»-ն պետք է ընկնի արտաքին դռան կադրի վրա (14:12-ից հետո) |
| VO3A | 16:06 → 18:06 | Համընկնում է hero line-ի հայտնվելու հետ (16:06) |
| VO3B | 18:15 → 20:20 | Համընկնում է supporting line-ի հետ (18:15). «մակարդակը»-ն լոգոյի բացման պահին է (20:06–20:18) |
| Music downbeat | 02:06 | = T1 peak = LF bloom |
| Music beat grid | 80 BPM (18 կադր), anchored 02:06 | S05-ի cut-երը beat-երի վրա |
| Music drop | 13:12 → 13:24 (low-pass) | |
| Brand sound | 20:00 | = լույսի գծի հայտնվելը |
| SFX | Ըստ 06, բաժին 7.1 | |
| Flow native audio | **Mute** բոլոր clip-երում | |

Եթե VO take-ի տևողությունը տարբերվում է, պատկերը (S06A/S06B ±6 կադր, S07-ի ներքին timing) հարմարեցվում է ձայնին, ոչ թե հակառակը (տես 06, բաժին 3)։

## 7. Տեքստ և motion graphics

| Տարր | TC | Մանրամասն |
|---|---|---|
| CAP1 | 02:15 → 05:05 | 07, բաժին 6 |
| CAP2 | 13:15 → 15:24 | 07, բաժին 6 |
| Hero line | 16:06 → 20:12 | 07, բաժին 5 |
| Supporting line | 18:15 → 20:12 | 07, բաժին 5 |
| Լոգոյի reveal | 20:00 → 20:20 | 07, բաժին 5 |
| Descriptor | 20:12 → 22:00 | 07, բաժին 5 |
| CTA | 20:16 → 22:00 | 07, բաժին 5 |

**Հայերեն տեքստի ստուգում.** Վերջակետը «։» է (U+0589), հարցական նշանը «՞» (U+055E) է, չակերտները «» են։ Copy-ը պատճենել միայն 00-ից։ Rendering-ից հետո ստուգել, որ ոչ մի տառ չի փոխարինվել «tofu» քառակուսիով։

## 8. Instagram safe zones

| Գոտի | px (1080×1920) | Կանոն |
|---|---|---|
| Վերև | y 0 → 270 (~14%) | Ոչ մի տեքստ կամ լոգո |
| Ներքև | y 1248 → 1920 (~35%) | Ոչ մի տեքստ կամ լոգո (caption, UI, CTA կոճակ) |
| Կողքեր | x 0 → 65 և x 1015 → 1080 (~6%) | Ոչ մի տեքստ |
| Աջ սյուն | x 960 → 1080, y 900 → 1700 | Reels-ի կոճակներ. այստեղ կարևոր պատկեր չլինի |

Թվերը Meta-ի Reels ads safe-zone առաջարկներից են. հրապարակելուց առաջ ստուգել Meta-ի ընթացիկ ուղեցույցը (այս session-ում չի ստուգվել)։ Բոլոր տեքստերը այս փաստաթղթում արդեն 270–1248 միջակայքում են։ Վերջնական ստուգում՝ export-ը դիտել Instagram-ի preview-ում (կամ overlay template-ով)։

## 9. Color grading

1. **Normalize.** Յուրաքանչյուր clip-ը բերել grade anchor-ին (REF_01 արտաքին, REF_05 ներքին)՝ exposure, white balance, black level։
2. **Look.** Արտաքին և ներքին LUT/node tree ըստ `02`, բաժին 7 և 11։
3. **Shot match.** S01 ↔ S06B (պետք է նույնական լինեն), S02 ↔ S06A ↔ S05a ↔ S05d (լոբբի), S03B ↔ S05b, S04B ↔ S05c։
4. **Ոսկի.** Hue vs Sat-ով սահմանափակել (≤ 55%), ստուգել vectorscope-ով։
5. **Finishing.** Halation → grain → vignette (07, բաժին 3.5)։ Grain-ը **վերջինն** է։
6. **QC.** Waveform, vectorscope, false color, Instagram-ի preview հեռախոսում, լիարժեք և նվազեցված պայծառությամբ։

## 10. Export settings

### 10.1 Delivery master (Instagram / Facebook)
| Պարամետր | Արժեք |
|---|---|
| Container | MP4 (`+faststart`) |
| Video | H.264 High, Level 4.2, 1080×1920, 24 fps, yuv420p, progressive |
| Bitrate | 2-pass VBR, target 20 Mbps, max 30 Mbps (կամ CRF 16, preset slow) |
| GOP | 48 (2 վրկ), closed |
| Color tags | BT.709 primaries / transfer / matrix |
| Audio | AAC-LC 48 kHz stereo 320 kbps, −14 LUFS, ≤ −1 dBTP |
| Անուն | `RISEUP_PODYEZD_HOOK-A_22s_1080x1920_v01.mp4` |

Օրինակ ffmpeg (նախնական graded/finished intermediate-ից).
```bash
ffmpeg -i RISEUP_PODYEZD_FINISHED_ProRes.mov -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -preset slow -crf 16 -maxrate 30M -bufsize 60M -g 48 -keyint_min 48 -sc_threshold 0 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -r 24 -c:a aac -b:a 320k -ar 48000 -movflags +faststart RISEUP_PODYEZD_HOOK-A_22s_1080x1920_v01.mp4
```

### 10.2 Archive / mezzanine master
ProRes 422 HQ, 1080×1920, 24 fps, PCM 48 kHz / 24-bit, առանց loudness սահմանափակման (−14 LUFS mix-ով)։ Սա բոլոր հետագա վերափոխումների աղբյուրն է։

### 10.3 Alternate high-quality master (միայն եթե արդարացված է)
**2160×3840, H.265 Main10 կամ ProRes 422 HQ**, միայն եթե. (ա) source-ը 4K upscale է արվել Flow-ում (Ultra) կամ փորձարկված upscaler-ով, (բ) 100%-ով artifact չկա։ Instagram-ը ցուցադրում է 1080 լայնությամբ, ուստի 4K master-ը archival/future-proof է (YouTube Shorts, outdoor screen, pitch), ոչ թե Instagram-ի որակի պահանջ։ **Չանել**, եթե source-ը 720p է և upscale-ը տալիս է waxy texture։

### 10.4 Լրացուցիչ տարբերակներ
| Տարբերակ | Ինչն է փոխվում |
|---|---|
| `HOOK-B` | 00:00–05:12-ը ըստ 05, բաժին 15 |
| `HOOK-C` | 00:03–01:18 curiosity text-ը |
| `NOCAP` | Առանց CAP1/CAP2 |
| `EXT-END` (23.5 վրկ) | S07-ը +36 կադր hold (CTA-ն ավելի երկար). Stories-ի և conversion-ի համար |
| `ALT-VO-F` | Կանացի ձայնով (եթե գեներացված է) |

## 11. Claude Code-ի համար՝ վերադարձի հրահանգ

Երբ asset-ները պատրաստ են, ուղարկել մոտավորապես այսպիսի հաղորդագրություն.

> «Assets-ը `RISEUP_PODYEZD_ASSETS/`-ում են (path՝ …)։ Հավաքիր RISEUP «Մուտքը» գովազդը ըստ `docs/RISEUP_PODYEZD_COMMERCIAL/08_FINAL_EDITOR_HANDOFF.md`-ի և `07_TRANSITIONS_3D_AND_VFX_PLAN.md`-ի։ Ընտրված take-երը նշված են generation log-ում։ Նախ անցկացրու բաժին 2-ի source evaluation-ը և ցույց տուր արդյունքները, հետո հավաքիր Hook A-ն։»

Claude Code-ը կօգտագործի ffmpeg-ը (trim, reverse, retime, transitions, grade, mix, export) և Remotion-ը (ձյուն, մասնիկներ, caption-ներ, end card՝ Noto Sans Armenian-ով)։

## 12. Մնացորդային ռիսկեր մոնտաժում

| Ռիսկ | Լուծում |
|---|---|
| S01-ի և S06B-ի դուռը չեն համընկնում (գույն, framing) | Shot match grade, S06B-ը կարելի է փոխարինել V01 reversed-ով, որը երաշխավորված նույն դուռն է |
| Insert-ների փայլը չի համընկնում anchor-ին | Reposition ≤ 105%, այլապես ընտրել այլ 18 կադր |
| VO-ն չի տեղավորվում | Պատկերը հարմարեցնել (բաժին 6), կամ EXT-END տարբերակ |
| Upscale-ը վատացնում է | Lanczos + grain (բաժին 2) |
| Instagram-ի re-encode-ը քանդում է մութ գրադիենտները | Grain-ը օգնում է. չիջեցնել bitrate-ը. խուսափել զուտ սև մեծ մակերեսներից (S07-ի ֆոնը `#0A0908` է grain-ով) |
