/*
 * DEMO stand-in for listings found on an outside site (list.am). Nothing here is real: list.am is not connected
 * and is not searched. The listings, owners and phone numbers (+374 00 …, an unused range) are invented, and the
 * photos are the bundled AI-generated demo photos. The finder page labels every one of them as a demo listing.
 */
import type { District, Property, PropertyType, Text } from "../types";

export interface ExternalListing extends Property {
  site: "listam";
  /** Days since the listing was posted. */
  postedDays: number;
}

const L = (hy: string, ru: string, en: string): Text => ({ hy, ru, en });

const DIST: Record<District, { hy: string; hyIn: string; ru: string; ruIn: string; en: string; usdSqm: number }> = {
  kentron: { hy: "Կենտրոն", hyIn: "Կենտրոնում", ru: "Центр", ruIn: "в Центре", en: "Kentron", usdSqm: 2300 },
  arabkir: { hy: "Արաբկիր", hyIn: "Արաբկիրում", ru: "Арабкир", ruIn: "в Арабкире", en: "Arabkir", usdSqm: 1900 },
  ajapnyak: { hy: "Աջափնյակ", hyIn: "Աջափնյակում", ru: "Аджапняк", ruIn: "в Аджапняке", en: "Ajapnyak", usdSqm: 1350 },
  davtashen: { hy: "Դավթաշեն", hyIn: "Դավթաշենում", ru: "Давташен", ruIn: "в Давташене", en: "Davtashen", usdSqm: 1500 },
  avan: { hy: "Ավան", hyIn: "Ավանում", ru: "Аван", ruIn: "в Аване", en: "Avan", usdSqm: 1150 },
  nor_nork: { hy: "Նոր Նորք", hyIn: "Նոր Նորքում", ru: "Нор Норк", ruIn: "в Нор Норке", en: "Nor Nork", usdSqm: 1250 },
  malatia: { hy: "Մալաթիա-Սեբաստիա", hyIn: "Մալաթիա-Սեբաստիայում", ru: "Малатия-Себастия", ruIn: "в Малатии-Себастии", en: "Malatia-Sebastia", usdSqm: 1250 },
  shengavit: { hy: "Շենգավիթ", hyIn: "Շենգավիթում", ru: "Шенгавит", ruIn: "в Шенгавите", en: "Shengavit", usdSqm: 1200 },
  erebuni: { hy: "Էրեբունի", hyIn: "Էրեբունիում", ru: "Эребуни", ruIn: "в Эребуни", en: "Erebuni", usdSqm: 1100 },
  kanaker: { hy: "Քանաքեռ-Զեյթուն", hyIn: "Քանաքեռ-Զեյթունում", ru: "Канакер-Зейтун", ruIn: "в Канакер-Зейтуне", en: "Kanaker-Zeytun", usdSqm: 1400 },
  nork_marash: { hy: "Նորք-Մարաշ", hyIn: "Նորք-Մարաշում", ru: "Норк-Мараш", ruIn: "в Норк-Мараше", en: "Nork-Marash", usdSqm: 1650 },
  nubarashen: { hy: "Նուբարաշեն", hyIn: "Նուբարաշենում", ru: "Нубарашен", ruIn: "в Нубарашене", en: "Nubarashen", usdSqm: 750 },
};

const OWNERS: [string, string, string][] = [
  ["Արմեն Գասպարյան", "Армен Гаспарян", "Armen Gasparyan"], ["Լուսինե Մկրտչյան", "Лусине Мкртчян", "Lusine Mkrtchyan"],
  ["Գագիկ Հարությունյան", "Гагик Арутюнян", "Gagik Harutyunyan"], ["Անահիտ Պողոսյան", "Анаит Погосян", "Anahit Poghosyan"],
  ["Սամվել Մանուկյան", "Самвел Манукян", "Samvel Manukyan"], ["Կարինե Ղազարյան", "Карине Казарян", "Karine Ghazaryan"],
  ["Տիգրան Վարդանյան", "Тигран Варданян", "Tigran Vardanyan"], ["Նունե Սահակյան", "Нуне Саакян", "Nune Sahakyan"],
  ["Վահե Բաղդասարյան", "Ваге Багдасарян", "Vahe Baghdasaryan"], ["Մարինե Ավագյան", "Марине Авагян", "Marine Avagyan"],
  ["Հայկ Ներսիսյան", "Айк Нерсисян", "Hayk Nersisyan"], ["Գոհար Մելքոնյան", "Гоар Мелконян", "Gohar Melkonyan"],
];

/** [district, type, rooms, area, floor, floors, newBuilding, renovated, deal] */
type Spec = [District, PropertyType, number, number, number, number, boolean, boolean, "sale" | "rent"];
const SPECS: Spec[] = [
  ["arabkir", "apartment", 3, 82, 6, 10, false, true, "sale"],
  ["arabkir", "apartment", 2, 58, 3, 9, false, false, "sale"],
  ["arabkir", "apartment", 3, 96, 11, 16, true, true, "sale"],
  ["kentron", "apartment", 2, 64, 4, 5, false, true, "sale"],
  ["kentron", "apartment", 3, 105, 8, 14, true, true, "sale"],
  ["kentron", "apartment", 1, 42, 2, 5, false, true, "sale"],
  ["kentron", "apartment", 2, 60, 5, 9, false, true, "rent"],
  ["ajapnyak", "apartment", 2, 52, 7, 9, false, false, "sale"],
  ["ajapnyak", "apartment", 3, 74, 10, 16, true, true, "sale"],
  ["davtashen", "apartment", 3, 88, 9, 14, true, false, "sale"],
  ["davtashen", "house", 5, 220, 0, 2, false, true, "sale"],
  ["nork_marash", "apartment", 3, 78, 4, 5, true, true, "sale"],
  ["nork_marash", "apartment", 2, 61, 3, 5, true, false, "sale"],
  ["nork_marash", "house", 4, 180, 0, 2, false, true, "sale"],
  ["nor_nork", "apartment", 2, 48, 5, 9, false, true, "sale"],
  ["nor_nork", "apartment", 3, 70, 2, 9, false, false, "sale"],
  ["nor_nork", "apartment", 4, 92, 8, 9, false, true, "sale"],
  ["avan", "apartment", 3, 76, 6, 9, false, true, "sale"],
  ["avan", "apartment", 4, 86, 1, 9, false, false, "sale"],
  ["malatia", "apartment", 3, 80, 2, 14, false, true, "sale"],
  ["malatia", "apartment", 2, 55, 9, 14, false, false, "sale"],
  ["malatia", "house", 4, 160, 0, 2, false, true, "sale"],
  ["shengavit", "apartment", 3, 84, 3, 4, false, true, "sale"],
  ["shengavit", "house", 4, 130, 0, 1, false, false, "sale"],
  ["erebuni", "house", 5, 240, 0, 2, false, true, "sale"],
  ["erebuni", "apartment", 2, 57, 4, 9, false, true, "sale"],
  ["kanaker", "apartment", 3, 72, 7, 16, true, true, "sale"],
  ["kanaker", "apartment", 2, 59, 2, 5, false, false, "sale"],
  ["arabkir", "apartment", 2, 65, 6, 12, true, true, "rent"],
  ["kentron", "commercial", 0, 120, 1, 5, false, true, "sale"],
  ["nubarashen", "land", 0, 600, 0, 0, false, false, "sale"],
  ["ajapnyak", "apartment", 1, 38, 3, 9, false, true, "rent"],
];

/** Bundled AI-generated demo photo sets (public/images/properties/<id>/) by property type. */
const PHOTO_SETS: Record<PropertyType, [string, string[]][]> = {
  apartment: [
    ["P-101", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-view"]],
    ["P-102", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-103", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-104", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-107", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-view"]],
    ["P-108", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-110", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-112", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-113", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
    ["P-115", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"]],
  ],
  house: [["P-105", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-outside"]], ["P-109", ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-outside"]]],
  commercial: [["P-111", ["01-facade", "02-office", "03-meeting", "04-parking"]], ["P-106", ["01-facade", "02-interior", "03-interior"]]],
  land: [["P-114", ["01-facade", "02-aerial", "03-road"]]],
  other: [["P-106", ["01-facade", "02-interior", "03-interior"]]],
};

const TYPE_HY: Record<PropertyType, string> = { apartment: "բնակարան", house: "առանձնատուն", commercial: "կոմերցիոն տարածք", land: "հողամաս", other: "գույք" };
const TYPE_RU: Record<PropertyType, string> = { apartment: "квартира", house: "дом", commercial: "коммерческое помещение", land: "участок", other: "объект" };
const TYPE_EN: Record<PropertyType, string> = { apartment: "apartment", house: "house", commercial: "commercial space", land: "land plot", other: "property" };
const RU_ROOMS = ["", "1-комнатная", "2-комнатная", "3-комнатная", "4-комнатная", "5-комнатный"];

function build(spec: Spec, i: number): ExternalListing {
  const [district, type, rooms, area, floor, floors, newB, reno, deal] = spec;
  const d = DIST[district];
  const sets = PHOTO_SETS[type];
  const [pid, names] = sets[i % sets.length];
  const ref = `LA-${(48213 + i * 137).toString()}`;
  // Prices: rough market level per district, rounded the way owners post them.
  const usd = type === "land" ? area * 60 : Math.round((area * d.usdSqm * (newB ? 1.12 : 1) * (reno ? 1.05 : 0.95)) / 1000) * 1000;
  const rentAmd = Math.round((area * 5200 * (district === "kentron" ? 1.4 : 1)) / 10000) * 10000;
  const price = deal === "rent" ? rentAmd : usd;
  const roomsHy = rooms ? `${rooms} սենյականոց ` : "";
  const roomsRu = rooms ? `${RU_ROOMS[rooms] ?? `${rooms}-комнатная`} ` : "";
  const roomsEn = rooms ? `${rooms}-room ` : "";
  const fl = floor ? { hy: `, ${floor}/${floors} հարկ`, ru: `, ${floor}/${floors} этаж`, en: `, floor ${floor} of ${floors}` } : { hy: "", ru: "", en: "" };
  const extrasHy = [newB && "նորակառույց", reno && "վերանորոգված"].filter(Boolean).join(", ");
  const extrasRu = [newB && "новостройка", reno && "с ремонтом"].filter(Boolean).join(", ");
  const extrasEn = [newB && "new building", reno && "renovated"].filter(Boolean).join(", ");
  const owner = OWNERS[i % OWNERS.length];
  return {
    id: ref,
    site: "listam",
    postedDays: (i * 5) % 19,
    externalRef: ref,
    title: L(
      `${deal === "rent" ? "Վարձով " : ""}${roomsHy}${TYPE_HY[type]} ${d.hyIn}`,
      `${deal === "rent" ? "Аренда: " : ""}${roomsRu}${TYPE_RU[type]} ${d.ruIn}`,
      `${deal === "rent" ? "For rent: " : ""}${roomsEn}${TYPE_EN[type]} in ${d.en}`,
    ),
    type,
    deal,
    price,
    currency: deal === "rent" ? "AMD" : "USD",
    city: "yerevan",
    district,
    address: L(d.hy, d.ru, d.en),
    area,
    rooms: rooms || undefined,
    floor: floor || undefined,
    floors: floors || undefined,
    description: L(
      `${roomsHy}${TYPE_HY[type]} ${d.hyIn}, ${area} մ²${fl.hy}${extrasHy ? `, ${extrasHy}` : ""}։ Սեփականատերից։`,
      `${roomsRu}${TYPE_RU[type]} ${d.ruIn}, ${area} м²${fl.ru}${extrasRu ? `, ${extrasRu}` : ""}. От собственника.`,
      `${roomsEn}${TYPE_EN[type]} in ${d.en}, ${area} m²${fl.en}${extrasEn ? `, ${extrasEn}` : ""}. From the owner.`,
    ),
    status: "available",
    agentId: "",
    owner: { name: L(...owner), phone: `+374 00 5${String(10 + ((i * 7) % 89)).padStart(2, "0")} ${String(100 + ((i * 53) % 899))}` },
    createdAt: 0,
    updatedAt: 0,
    source: "listam",
    images: names.map((n, j) => ({ id: `${ref}-ph${j}`, src: `/images/properties/${pid}/${n}.jpg`, thumb: `/images/properties/${pid}/${n}-sm.jpg`, demo: true })),
    palette: i % 6,
  };
}

export const EXTERNAL_DEMO: ExternalListing[] = SPECS.map(build);
