/*
 * Paste-in import of a listing the agent found on list.am (or any classifieds site).
 * The agent copies the listing's text and link from their browser; nothing is fetched from list.am.
 * Rule-based, like the finder: it reads Armenian, Russian and English labels and values.
 */
import { parseQuery } from "./finder";
import { CITIES, DISTRICTS, type City, type Currency, type DealType, type District, type PropertyType } from "./types";

export interface ListingDraft {
  deal: DealType;
  type: PropertyType;
  city: City;
  district?: District;
  rooms?: number;
  area?: number;
  floor?: number;
  floors?: number;
  price?: number;
  currency: Currency;
  title: string;
  description: string;
  ownerName: string;
  phone: string;
  url?: string;
  /** "LA-<item id>" for a list.am link. */
  externalRef?: string;
  /** Which fields were read from the text (the rest are defaults to check). */
  found: (keyof ListingDraft)[];
  /** A price in a currency the desk does not keep (€, ₽): the agent enters it. */
  otherCurrency?: string;
}

const num = (s: string) => Number(s.replace(/[\s\u00a0,']/g, "").replace(/\.(?=\d{3}(?!\d))/g, ""));
const firstInt = (text: string, patterns: RegExp[]) => {
  for (const re of patterns) { const m = re.exec(text); if (m) return Number(m[1]); }
  return undefined;
};

/** list.am item link → its id: https://www.list.am/item/12345678, /ru/item/…, /en/item/… */
export function listamItemId(text: string): string | undefined {
  return /list\.am\/(?:[a-z]{2}\/)?item\/(\d{5,12})/i.exec(text)?.[1];
}

/** Armenian phone in the text → "+374 XX XXX XXX". */
export function findPhone(text: string): string {
  const m = /(?:\+?374|(?<!\d)0)[\s\-()]*(\d{2})[\s\-()]*(\d{2,3})[\s\-]*(\d{2,3})[\s\-]*(\d{0,3})(?!\d)/.exec(text);
  if (!m) return "";
  const rest = `${m[2]}${m[3]}${m[4]}`;
  if (rest.length !== 6) return "";
  return `+374 ${m[1]} ${rest.slice(0, 3)} ${rest.slice(3)}`;
}

export function parseListing(raw: string, link = ""): ListingDraft {
  const text = raw.replace(/\u00a0/g, " ");
  const all = `${link} ${text}`;
  const q = parseQuery(text);
  const found: (keyof ListingDraft)[] = [];
  const lower = text.toLowerCase();

  const rentWords = /(վարձ|ամսական|օրական|аренд|сда[её]тся|в месяц|\/\s*мес|посуточ|for rent|per month|monthly|\/\s*month)/u;
  const deal: DealType = rentWords.test(lower) ? "rent" : q.req.deal;
  if (rentWords.test(lower) || q.dealGiven) found.push("deal");

  const type: PropertyType = q.req.types[0] ?? "apartment";
  if (q.req.types.length) found.push("type");

  const loc = q.req.locations[0];
  const district = loc && (DISTRICTS as readonly string[]).includes(loc) ? (loc as District) : undefined;
  const city: City = loc && (CITIES as readonly string[]).includes(loc) ? (loc as City) : "yerevan";
  if (loc) found.push(district ? "district" : "city");

  const rooms = firstInt(text, [/(?:սենյակների\s+քանակ(?:ը)?|количество\s+комнат|number\s+of\s+rooms|rooms)\s*[:\-–]?\s*(\d{1,2})(?!\d)/iu]) ?? q.req.roomsMin;
  if (rooms) found.push("rooms");

  const floors = firstInt(text, [
    /(?:հարկերի\s+քանակ(?:ը)?|շենքի\s+հարկայնություն|этажность(?:\s+дома)?|количество\s+этажей|floors\s+in\s+the\s+building|number\s+of\s+floors|building\s+floors)\s*[:\-–]?\s*(\d{1,2})(?!\d)/iu,
    /\d{1,2}\s*\/\s*(\d{1,2})\s*(?:հարկ|эт|floor)/iu,
    /(\d{1,2})\s*հարկանի/u,
    /из\s+(\d{1,2})(?!\d)/u,
    /(?<![\d/])(\d)\s*(?:floors|storeys|stories|этажа|этажей|-?этажн)/iu,
  ]);
  const floor = firstInt(text, [
    /(?<![\p{L}])(?:հարկ(?:ը)?|этаж|floor)\s*[:\-–]?\s*(\d{1,2})(?!\d)/iu,
    /(\d{1,2})\s*\/\s*\d{1,2}\s*(?:հարկ|эт|floor)/iu,
    /(\d{1,2})\s*-?\s*(?:րդ|ին)\s+հարկ/u,
    /(\d{1,2})\s*-?\s*(?:й|ой|ий)?\s*этаж/u,
  ]);
  if (floor) found.push("floor");
  if (floors) found.push("floors");

  let area: number | undefined;
  const al = /(?:ընդհանուր\s+մակերես(?:ը)?|մակերես(?:ը)?|общая\s+площадь|площадь|floor\s+area|total\s+area|area)\s*[:\-–]?\s*(\d{1,5}(?:[.,]\d+)?)/iu.exec(text)
    ?? /(\d{1,5}(?:[.,]\d+)?)\s*(?:ք\.?\s?մ\.?|քառ\.?\s*մ|մ²|кв\.?\s*м|м²|m²|sq\.?\s*m)/iu.exec(text);
  if (al) { area = Math.round(Number(al[1].replace(",", "."))); found.push("area"); }

  // Price: the first amount with a currency sign or word.
  let price: number | undefined, currency: Currency = deal === "rent" ? "AMD" : "USD", otherCurrency: string | undefined;
  const amount = "(\\d{1,3}(?:[\\s,.']\\d{3})+|\\d+)";
  const patterns: [RegExp, string][] = [
    [new RegExp(`\\$\\s*${amount}`, "u"), "USD"], [new RegExp(`${amount}\\s*(?:\\$|usd|դոլ|долл)`, "iu"), "USD"],
    [new RegExp(`֏\\s*${amount}`, "u"), "AMD"], [new RegExp(`${amount}\\s*(?:֏|amd|դրամ|драм)`, "iu"), "AMD"],
    [new RegExp(`€\\s*${amount}`, "u"), "EUR"], [new RegExp(`${amount}\\s*(?:€|eur|եվրո|евро)`, "iu"), "EUR"],
    [new RegExp(`₽\\s*${amount}`, "u"), "RUB"], [new RegExp(`${amount}\\s*(?:₽|rub|руб|ռուբլի)`, "iu"), "RUB"],
  ];
  let best: { at: number; value: number; cur: string } | undefined;
  for (const [re, cur] of patterns) {
    const m = re.exec(text);
    if (m && (best === undefined || m.index < best.at)) best = { at: m.index, value: num(m[1]), cur };
  }
  if (best && best.value > 0) {
    if (best.cur === "USD" || best.cur === "AMD") { price = best.value; currency = best.cur; found.push("price"); }
    else otherCurrency = best.cur;
  }

  const phone = findPhone(text);
  if (phone) found.push("phone");

  const id = listamItemId(all);
  const url = id ? `https://www.list.am/item/${id}` : (/https?:\/\/\S+/.exec(all)?.[0] ?? undefined);

  // Title: the first line that names the property; else built from the facts by the caller.
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  // Skip site navigation («Անշարժ գույք › Բնակարաններ») and prefer a line with a place or a number in it.
  const candidates = lines.filter((l) => l.length >= 8 && l.length <= 140 && !/https?:|[›»>|]|list\.am/i.test(l) && parseQuery(l).req.types.length > 0);
  const titleLine = candidates.find((l) => /\d/.test(l) || parseQuery(l).req.locations.length > 0) ?? candidates[0] ?? "";
  if (titleLine) found.push("title");
  const description = lines.filter((l) => l.length > 60 && l !== titleLine).join("\n").slice(0, 1500);

  return { deal, type, city: district ? "yerevan" : city, district, rooms, area, floor, floors, price, currency, title: titleLine, description, ownerName: "", phone, url, externalRef: id ? `LA-${id}` : undefined, found, otherCurrency };
}
