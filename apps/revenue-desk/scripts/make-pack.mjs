#!/usr/bin/env node
/*
 * Builds an agency demo pack (src/lib/demo/pack.ts) from an agency's PUBLIC listings.
 *
 *   node scripts/make-pack.mjs packs/<agency>        → public/pack/pack.json + public/pack/img/*.jpg + logo
 *
 * packs/<agency>/ (gitignored, never committed) holds:
 *   listings.json  the agency's published listings: [{ id, type, district, price, currency, area, land, rooms, floor,
 *                  floors, building, newBuilding, features[], images[] (storage paths) }]
 *   config.json    agency name, logo, notice, image base URL, which listing stands in for which seeded demo property,
 *                  and the client changes that make the fictional demo clients fit the real listings.
 *
 * Titles and descriptions are generated in hy/ru/en from the structured fields; no street addresses (district only).
 * Owners are fictional. Photos are downloaded once and resized (sharp), so the demo does not hotlink the agency's site.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/make-pack.mjs packs/<agency>");
const src = resolve(APP, dir);
const listings = JSON.parse(readFileSync(join(src, "listings.json"), "utf8"));
const cfg = JSON.parse(readFileSync(join(src, "config.json"), "utf8"));
const OUT = join(APP, "public", "pack");

const L = (hy, ru, en) => ({ hy, ru, en });
const DISTRICTS = {
  "Kentron": ["kentron", L("Կենտրոն", "Кентрон", "Kentron")],
  "Arabkir": ["arabkir", L("Արաբկիր", "Арабкир", "Arabkir")],
  "Ajapnyak": ["ajapnyak", L("Աջափնյակ", "Аджапняк", "Ajapnyak")],
  "Davtashen": ["davtashen", L("Դավթաշեն", "Давташен", "Davtashen")],
  "Avan": ["avan", L("Ավան", "Аван", "Avan")],
  "Nor Nork": ["nor_nork", L("Նոր Նորք", "Нор Норк", "Nor Nork")],
  "Malatia-Sebastia": ["malatia", L("Մալաթիա-Սեբաստիա", "Малатия-Себастия", "Malatia-Sebastia")],
  "Shengavit": ["shengavit", L("Շենգավիթ", "Шенгавит", "Shengavit")],
  "Erebuni": ["erebuni", L("Էրեբունի", "Эребуни", "Erebuni")],
  "Kanaker-Zeytun": ["kanaker", L("Քանաքեռ-Զեյթուն", "Канакер-Зейтун", "Kanaker-Zeytun")],
  "Nork-Marash": ["nork_marash", L("Նորք-Մարաշ", "Норк-Мараш", "Nork-Marash")],
  "Nork": ["nork_marash", L("Նորք", "Норк", "Nork")],
  "Nubarashen": ["nubarashen", L("Նուբարաշեն", "Нубарашен", "Nubarashen")],
};
const YEREVAN = L("Երևան", "Ереван", "Yerevan");
const TYPES = {
  apartment: ["apartment", L("բնակարան", "квартира", "apartment"), "ая"],
  house: ["house", L("առանձնատուն", "дом", "house"), "ый"],
  townhouse: ["house", L("թաունհաուս", "таунхаус", "townhouse"), "ый"],
  villa: ["house", L("վիլլա", "вилла", "villa"), "ая"],
  commercial: ["commercial", L("առևտրային տարածք", "коммерческое помещение", "commercial space"), "ое"],
  land: ["land", L("հողատարածք", "участок", "land plot"), "ый"],
};
const FEATURES = {
  furnished: L("կահավորված", "с мебелью", "furnished"),
  renovated: L("վերանորոգված", "с ремонтом", "renovated"),
  balcony: L("պատշգամբ", "балкон", "balcony"),
  elevator: L("վերելակ", "лифт", "lift"),
  intercom: L("դոմոֆոն", "домофон", "intercom"),
  garage: L("ավտոտնակ", "гараж", "garage"),
  garden: L("այգի", "сад", "garden"),
  heating: L("ջեռուցում", "отопление", "heating"),
  gas: L("գազ", "газ", "gas"),
  air_conditioning: L("օդորակիչ", "кондиционер", "air conditioning"),
  refrigerator: L("սառնարան", "холодильник", "fridge"),
  washing_machine: L("լվացքի մեքենա", "стиральная машина", "washing machine"),
  stove: L("սալօջախ", "плита", "stove"),
  appliances: L("կենցաղային տեխնիկա", "бытовая техника", "appliances"),
  basement: L("նկուղ", "подвал", "basement"),
  storage: L("պահեստ", "кладовая", "storage room"),
  security: L("պահակային ծառայություն", "охрана", "security"),
  playground: L("խաղահրապարակ", "детская площадка", "playground"),
  ararat_view: L("Արարատի տեսարան", "вид на Арарат", "view of Ararat"),
  city_view: L("տեսարան դեպի քաղաք", "вид на город", "city view"),
  yard_view: L("պատուհաններ դեպի բակ", "окна во двор", "windows onto the courtyard"),
  street_view: L("պատուհաններ դեպի փողոց", "окна на улицу", "windows onto the street"),
};
const BUILDING = {
  stone: L("Քարե շենք", "Каменный дом", "Stone building"),
  monolith: L("Մոնոլիտ շենք", "Монолитный дом", "Monolithic building"),
  panel: L("Պանելային շենք", "Панельный дом", "Panel building"),
};
const OWNERS = [
  L("Արտակ Բաղդասարյան", "Артак Багдасарян", "Artak Baghdasaryan"), L("Ռուզաննա Ղուկասյան", "Рузанна Гукасян", "Ruzanna Ghukasyan"),
  L("Համլետ Շահինյան", "Гамлет Шагинян", "Hamlet Shahinyan"), L("Լիանա Ներսիսյան", "Лиана Нерсисян", "Liana Nersisyan"),
  L("Գագիկ Մովսիսյան", "Гагик Мовсисян", "Gagik Movsisyan"), L("Սիրանուշ Ալեքսանյան", "Сирануш Алексанян", "Siranush Aleksanyan"),
  L("Մհեր Գասպարյան", "Мгер Гаспарян", "Mher Gasparyan"), L("Արփինե Բադալյան", "Арпине Бадалян", "Arpine Badalyan"),
  L("Վազգեն Քոչարյան", "Вазген Кочарян", "Vazgen Kocharyan"), L("Զարուհի Մարգարյան", "Заруи Маргарян", "Zaruhi Margaryan"),
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const each = (f) => L(f("hy"), f("ru"), f("en"));

function title(x, type, district) {
  const [, name, ruEnd] = TYPES[x.type] ?? TYPES.apartment;
  const where = district ? district[1] : YEREVAN;
  if (!x.rooms || type === "land" || type === "commercial") return each((l) => `${cap(name[l])}, ${where[l]}`);
  return L(
    `${x.rooms} սենյականոց ${name.hy}, ${where.hy}`,
    `${x.rooms}-комнатн${ruEnd} ${name.ru}, ${where.ru}`,
    `${x.rooms}-room ${name.en}, ${where.en}`,
  );
}

function description(x, extraNote) {
  const parts = { hy: [], ru: [], en: [] };
  const b = BUILDING[x.building];
  for (const l of ["hy", "ru", "en"]) {
    const first = [];
    if (b) first.push(b[l] + (x.newBuilding ? { hy: ", նորակառույց", ru: ", новостройка", en: ", new build" }[l] : ""));
    if (x.floor && x.floors) first.push({ hy: `${x.floor}/${x.floors} հարկ`, ru: `${x.floor}/${x.floors} этаж`, en: `floor ${x.floor} of ${x.floors}` }[l]);
    else if (x.floors) first.push({ hy: `${x.floors} հարկանի`, ru: `${x.floors} этаж(а)`, en: `${x.floors} storeys` }[l]);
    if (x.land) first.push({ hy: `հողամաս՝ ${x.land} մ²`, ru: `участок ${x.land} м²`, en: `${x.land} m² plot` }[l]);
    if (first.length) parts[l].push(cap(first.join(", ")) + (l === "hy" ? "։" : "."));
    const feats = x.features.map((f) => FEATURES[f]?.[l]).filter(Boolean);
    if (feats.length) parts[l].push(cap(feats.join(", ")) + (l === "hy" ? "։" : "."));
    if (x.priceNote) parts[l].push(x.priceNote[l]);
    if (extraNote) parts[l].push(extraNote[l]);
  }
  return each((l) => parts[l].join(" "));
}

async function photo(path, name) {
  const res = await fetch(`${cfg.imageBase}/${path}`);
  if (!res.ok) throw new Error(`${res.status} for ${path}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).rotate().resize({ width: 1280, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(join(OUT, "img", `${name}.jpg`));
  await sharp(buf).rotate().resize({ width: 480, withoutEnlargement: true }).jpeg({ quality: 72, mozjpeg: true }).toFile(join(OUT, "img", `${name}-sm.jpg`));
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "img"), { recursive: true });

const byKey = new Map(Object.entries(cfg.listings ?? {})); // listing id prefix → { seed?, status?, agent?, owner?, created? }
const agents = cfg.agents ?? ["ani", "narek", "davit", "mariam", "lilit"];
const sources = ["owner", "referral", "owner", "partner", "website"];
const propertyMap = {};
const properties = [];
let free = 0;

for (const [i, x] of listings.entries()) {
  const key = [...byKey.keys()].find((k) => x.id.startsWith(k));
  const c = key ? byKey.get(key) : {};
  const id = `P-${201 + i}`;
  if (c.seed) propertyMap[c.seed] = id;
  const type = (TYPES[x.type] ?? TYPES.apartment)[0];
  const district = x.district ? DISTRICTS[x.district] : undefined;
  if (x.district && !district) console.warn(`unknown district "${x.district}" (listing ${x.id.slice(0, 8)})`);
  let { price, currency } = x;
  if (currency === "EUR") {
    // The app keeps AMD and USD only: convert at the configured rate and say so in the description.
    x.priceNote = L(`Գինը՝ ${price.toLocaleString("en-US")} €։`, `Цена: ${price.toLocaleString("en-US")} €.`, `Listed at €${price.toLocaleString("en-US")}.`);
    price = Math.round((price * cfg.eurAmd) / 100000) * 100000;
    currency = "AMD";
  }
  const images = [];
  for (const [j, path] of x.images.slice(0, cfg.photosPerListing ?? 5).entries()) {
    const name = `${id}-${j + 1}`;
    await photo(path, name);
    images.push({ id: `${id}-ph${j}`, src: `/pack/img/${name}.jpg`, thumb: `/pack/img/${name}-sm.jpg` });
  }
  const ownerIdx = i % OWNERS.length;
  properties.push({
    id, type, deal: "sale", price, currency, city: "yerevan", district: district?.[0],
    // Public listings carry no street address (the website shows the district only).
    address: L("Ճշգրիտ հասցեն՝ գործակալից", "Точный адрес — у агента", "Exact address from the agent"),
    area: x.area ?? 0, rooms: x.rooms ?? undefined, floor: x.floor ?? undefined, floors: x.floors ?? undefined,
    title: title(x, type, district), description: description(x, cfg.sourceNote),
    status: c.status ?? "available",
    agentId: c.agent ?? agents[free++ % agents.length],
    owner: c.owner ?? { name: OWNERS[ownerIdx], phone: `+374 00 4${String(10 + i).padStart(2, "0")} ${String(100 + i * 7).slice(-3)}` },
    source: sources[i % sources.length],
    images, palette: i % 6,
    created: c.created ?? -(2 + ((i * 7) % 54)),
  });
  process.stdout.write(".");
}

for (const seed of cfg.drop ?? []) propertyMap[seed] = null;
if (cfg.logo) copyFileSync(resolve(src, cfg.logo), join(OUT, "logo.png"));
const pack = {
  id: cfg.id, company: cfg.company, logo: cfg.logo ? "/pack/logo.png" : undefined, notice: cfg.notice,
  properties, propertyMap, leads: cfg.leads, viewings: cfg.viewings, tasks: cfg.tasks,
};
writeFileSync(join(OUT, "pack.json"), JSON.stringify(pack));
console.log(`\n${properties.length} listings, ${properties.reduce((n, p) => n + p.images.length, 0)} photos → public/pack/`);
const unmapped = ["P-101", "P-102", "P-103", "P-104", "P-105", "P-106", "P-107", "P-108", "P-109", "P-110", "P-111", "P-112", "P-113", "P-114", "P-115"].filter((s) => !(s in propertyMap));
if (unmapped.length) console.warn(`seed properties without a listing (their viewings/tasks stay pointing at nothing): ${unmapped.join(", ")}`);
