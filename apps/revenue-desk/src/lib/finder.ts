/*
 * Property finder: turns a short description the agent typed or dictated ("3-room flat in Arabkir up to $150k")
 * into search requirements. Rule-based and transparent (no AI service): it reads Armenian, Russian and English
 * words for the deal, property type, district, rooms, area and budget, and reports which words it understood.
 */
import type { Currency, DealType, LocationId, Property, PropertyType, Requirements } from "./types";

export type Feature = "newBuilding" | "renovated" | "furnished" | "balcony" | "garage" | "elevator";
export const FEATURES: Feature[] = ["newBuilding", "renovated", "furnished", "balcony", "garage", "elevator"];

export interface FinderQuery {
  req: Requirements;
  /** Whether the deal type was said; when not, both sale and rent listings are searched. */
  dealGiven: boolean;
  features: Feature[];
  /** Nothing usable was recognised. */
  empty: boolean;
}

/* Word stems, matched at the start of a word so Armenian case endings («Արաբկիրում») still match. */
const LOC: [LocationId, string[]][] = [
  ["nork_marash", ["նորք-մարաշ", "նորք մարաշ", "նորքմարաշ", "норк-мараш", "норк мараш", "nork-marash", "nork marash"]],
  ["nor_nork", ["նոր նորք", "նոր-նորք", "нор норк", "нор-норк", "nor nork", "nor-nork"]],
  ["kentron", ["կենտրոն", "центр", "kentron", "center", "centre", "downtown"]],
  ["arabkir", ["արաբկիր", "арабкир", "arabkir"]],
  ["ajapnyak", ["աջափնյակ", "аджапняк", "ajapnyak"]],
  ["davtashen", ["դավթաշեն", "давташен", "davtashen"]],
  ["avan", ["ավան", "аван", "avan"]],
  ["malatia", ["մալաթիա", "սեբաստիա", "малатия", "себастия", "malatia", "sebastia"]],
  ["shengavit", ["շենգավիթ", "шенгавит", "shengavit"]],
  ["erebuni", ["էրեբունի", "эребуни", "erebuni"]],
  ["kanaker", ["քանաքեռ", "զեյթուն", "канакер", "зейтун", "kanaker", "zeytun"]],
  ["nubarashen", ["նուբարաշեն", "нубарашен", "nubarashen"]],
  ["abovyan", ["աբովյան քաղաք", "աբովյանում", "абовян", "abovyan"]],
  ["tsaghkadzor", ["ծաղկաձոր", "цахкадзор", "tsaghkadzor"]],
  ["dilijan", ["դիլիջան", "дилижан", "dilijan"]],
];
const TYPES: [PropertyType, string[]][] = [
  ["apartment", ["բնակարան", "квартир", "apartment", "flat", "studio", "ստուդիա", "студи"]],
  ["house", ["առանձնատ", "տուն", "տնակ", "дом", "особняк", "коттедж", "таунхаус", "house", "villa", "townhouse", "cottage"]],
  ["commercial", ["կոմերցիոն", "օֆիս", "գրասենյակ", "խանութ", "офис", "коммерч", "магазин", "office", "commercial", "shop", "retail"]],
  ["land", ["հողամաս", "հող", "участ", "земл", "land", "plot"]],
];
const RENT = ["վարձ", "аренд", "снять", "сдаю", "сдается", "сдаётся", "rent", "lease"];
const SALE = ["վաճառ", "գնել", "գնում", "կգնի", "куп", "прода", "buy", "sale", "purchase"];
const FEAT: [Feature, string[]][] = [
  ["newBuilding", ["նորակառույց", "նոր շենք", "новостро", "новый дом", "new build", "new-build"]],
  ["renovated", ["վերանորոգ", "ремонт", "renovat", "refurbish"]],
  ["furnished", ["կահավոր", "կահույք", "мебел", "меблир", "furnish"]],
  ["balcony", ["պատշգամբ", "балкон", "balcony"]],
  ["garage", ["ավտոտնակ", "гараж", "garage", "parking", "կայանատեղ", "паркинг"]],
  ["elevator", ["վերելակ", "лифт", "elevator", "lift"]],
];
/** Words people use for the number of rooms. */
const ROOM_WORDS: [number, string[]][] = [
  [1, ["միասենյակ", "մեկ սենյակ", "однокомнат", "одноком", "однушк", "one-room", "one room", "one-bedroom", "studio"]],
  [2, ["երկսենյակ", "երկու սենյակ", "двухкомнат", "двухком", "двушк", "two-room", "two room", "two-bedroom", "two bedroom"]],
  [3, ["եռասենյակ", "երեքսենյակ", "երեք սենյակ", "трехкомнат", "трёхкомнат", "трешк", "трёшк", "three-room", "three room", "three-bedroom", "three bedroom"]],
  [4, ["քառասենյակ", "չորսսենյակ", "չորս սենյակ", "четырехкомнат", "четырёхкомнат", "four-room", "four room", "four-bedroom", "four bedroom"]],
  [5, ["հնգասենյակ", "հինգ սենյակ", "пятикомнат", "five-room", "five room", "five-bedroom"]],
];
const NUM_WORDS: Record<string, number> = {
  "մեկ": 1, "երկու": 2, "երեք": 3, "չորս": 4, "հինգ": 5, "վեց": 6, "յոթ": 7, "ութ": 8, "ինը": 9, "տաս": 10, "հարյուր": 100,
  "один": 1, "два": 2, "три": 3, "четыре": 4, "пять": 5, "сто": 100, "двести": 200, "триста": 300,
  "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "hundred": 100,
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Finds a stem at the start of a word; returns its index or -1. */
function findStem(text: string, stem: string): number {
  const m = new RegExp(`(?<![\\p{L}])${esc(stem)}`, "u").exec(text);
  return m ? m.index : -1;
}
const hasAny = (text: string, stems: string[]) => stems.some((s) => findStem(text, s) >= 0);

/** Normalises spoken and typed numbers: "150 000" → "150000", "1,5" → "1.5", "երեք հարյուր" → "300". */
function normalise(raw: string) {
  let s = ` ${raw.toLowerCase().replace(/[«»"“”]/g, " ").replace(/\s+/g, " ")} `;
  s = s.replace(/(\d)[\s\u00a0'’,.](?=\d{3}(?!\d))/g, "$1"); // thousands separators
  s = s.replace(/(\d),(\d)/g, "$1.$2");
  // "երեք հարյուր" / "три сто" style compounds, then single number words.
  s = s.replace(/(?<![\p{L}])(\p{L}+)\s+(հարյուր|hundred)(?![\p{L}])/gu, (m, a: string) => (NUM_WORDS[a] ? ` ${NUM_WORDS[a] * 100} ` : m));
  for (const [w, n] of Object.entries(NUM_WORDS)) s = s.replace(new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "gu"), ` ${n} `);
  return s.replace(/\s+/g, " ");
}

const AREA_UNIT = "(?:քմ|ք\\.մ\\.?|քառ(?:ակուսի)?\\.?\\s*մ(?:ետր)?|մ²|մ2|кв\\.?\\s*м\\.?|квадрат\\S*|м²|м2|sqm|sq\\.?\\s*m|m²|m2|square\\s*met\\S*|метр\\S*|մետր\\S*)";
const ROOM_UNIT = "(?:սենյակ\\S*|սեն\\.?|комнат\\S*|комн\\.?|к\\.?(?![\\p{L}])|room\\S*|bedroom\\S*|br(?![\\p{L}]))";
const SCALE = "(?:հազար|հազ\\.?|тыс\\S*|thousand|k(?![\\p{L}])|к(?![\\p{L}])|միլիոն|մլն|млн|миллион\\S*|million|mln|m(?![\\p{L}\\d²2]))";
const USD = /(\$|դոլ|долл|доллар|бакс|usd|dollar)/u;
const AMD = /(֏|դրամ|драм|amd|dram)/u;

export function parseQuery(raw: string): FinderQuery {
  const s = normalise(raw);
  const req: Requirements = { deal: "sale", types: [], locations: [], currency: "USD" };
  let dealGiven = false;
  if (hasAny(s, RENT)) { req.deal = "rent"; dealGiven = true; } else if (hasAny(s, SALE)) dealGiven = true;

  for (const [type, stems] of TYPES) if (hasAny(s, stems)) req.types.push(type);
  // "տուն" also appears in compound words for a flat («բնակարան-տուն» is rare); keep both if both said.

  let rest = s;
  for (const [loc, stems] of LOC) {
    for (const st of stems) {
      const i = findStem(rest, st);
      if (i >= 0) { if (!req.locations.includes(loc)) req.locations.push(loc); rest = rest.slice(0, i) + " ".repeat(st.length) + rest.slice(i + st.length); }
    }
  }
  // Plain «Նորք» (without «Նոր» or «Մարաշ») is usually Nork-Marash.
  if (!req.locations.includes("nork_marash") && !req.locations.includes("nor_nork") && hasAny(rest, ["նորք", "норк", "nork"])) req.locations.push("nork_marash");

  const features = FEAT.filter(([, stems]) => hasAny(s, stems)).map(([f]) => f);

  // Rooms: "3 սենյականոց", "3-комнатная", "3 room", or words.
  let used = s;
  const rm = new RegExp(`(?<![\\d.])(\\d{1,2})\\s*[-–]?\\s*${ROOM_UNIT}`, "u").exec(used);
  if (rm) { const n = Number(rm[1]); if (n >= 1 && n <= 12) { req.roomsMin = n; req.roomsMax = n; } used = used.replace(rm[0], " "); }
  else for (const [n, words] of ROOM_WORDS) if (hasAny(s, words)) { req.roomsMin = n; req.roomsMax = n; break; }
  if (req.roomsMin && !req.types.length) req.types.push("apartment");

  // Area: "80 քմ", "80-100 м2".
  const ar = new RegExp(`(?<![\\d.])(\\d{2,4})(?:\\s*[-–]\\s*(\\d{2,4}))?\\s*${AREA_UNIT}`, "u").exec(used);
  if (ar) {
    const a = Number(ar[1]), b = ar[2] ? Number(ar[2]) : undefined;
    if (b) { req.areaMin = Math.min(a, b); req.areaMax = Math.max(a, b); } else { req.areaMin = Math.round(a * 0.85); req.areaMax = Math.round(a * 1.2); }
    used = used.replace(ar[0], " ");
  }

  // Budget: the remaining numbers with a currency, a scale word, or that are large enough to be a price.
  const money = new RegExp(`(\\$\\s*)?(\\d+(?:\\.\\d+)?)(?:\\s*[-–]\\s*(\\d+(?:\\.\\d+)?))?\\s*(${SCALE})?\\s*(\\S{0,12})`, "gu");
  const found: { lo?: number; hi: number; cur?: Currency; ctx: string }[] = [];
  for (const m of used.matchAll(money)) {
    const scaleWord = m[4] ?? "";
    const scale = /^(հազ|тыс|thousand|k$|к$)/u.test(scaleWord) ? 1e3 : scaleWord ? 1e6 : 1;
    const a = Number(m[2]) * scale, b = m[3] ? Number(m[3]) * scale : undefined;
    const tail = `${m[1] ?? ""} ${m[5] ?? ""} ${scaleWord}`;
    const cur: Currency | undefined = USD.test(tail) || m[1] ? "USD" : AMD.test(tail) ? "AMD" : undefined;
    const big = Math.max(a, b ?? 0);
    if (!cur && !scaleWord && big < 10000) continue; // floors, building numbers, years…
    const before = used.slice(Math.max(0, (m.index ?? 0) - 14), m.index ?? 0);
    found.push({ lo: b !== undefined ? Math.min(a, b) : undefined, hi: b !== undefined ? Math.max(a, b) : a, cur, ctx: before });
  }
  if (found.length) {
    const x = found[0];
    const cur: Currency = x.cur ?? (req.deal === "rent" ? (x.hi >= 20000 ? "AMD" : "USD") : x.hi >= 3_000_000 ? "AMD" : "USD");
    req.currency = cur;
    const from = /(սկսած|от|from|min|նվազագույն)\s*$/u.test(x.ctx);
    if (x.lo !== undefined) { req.budgetMin = x.lo; req.budgetMax = x.hi; }
    else if (from) req.budgetMin = x.hi;
    else req.budgetMax = x.hi; // "up to", "մինչև", or a plain price: treated as the ceiling
  } else if (req.deal === "rent") req.currency = "AMD";
  // A budget in the tens of thousands of dollars is a purchase, not a monthly rent.
  const ceiling = req.budgetMax ?? req.budgetMin;
  if (!dealGiven && ceiling !== undefined && (req.currency === "USD" ? ceiling : ceiling / 400) >= 20000) dealGiven = true;

  const empty = !dealGiven && !req.types.length && !req.locations.length && req.roomsMin === undefined && req.areaMin === undefined && req.budgetMax === undefined && req.budgetMin === undefined && !features.length;
  return { req, dealGiven, features, empty };
}

/** Feature words found in a listing's description (in any of its languages). */
export function listingFeatures(p: Pick<Property, "description" | "title">): Feature[] {
  const text = [p.title, p.description].map((v) => (typeof v === "string" ? v : Object.values(v ?? {}).join(" "))).join(" ").toLowerCase();
  return FEAT.filter(([, stems]) => stems.some((st) => text.includes(st))).map(([f]) => f);
}
export const dealsFor = (q: FinderQuery): DealType[] => (q.dealGiven ? [q.req.deal] : ["sale", "rent"]);
