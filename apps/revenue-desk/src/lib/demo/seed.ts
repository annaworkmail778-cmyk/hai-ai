/*
 * DEMO data for the fictional agency "Ararat Realty". Hand-written records (not random), so every relationship makes sense:
 * viewings reference real clients/properties/agents, closed deals match property statuses, and totals agree.
 * Dates are relative to the moment the data is created (first visit or "Reset demo data").
 * Phone numbers use the non-dialable +374 00 prefix; emails use example.com.
 */
import { DAY, HOUR, MIN, addDays, at, nextSlot, shiftBusinessMinutes, startOfWeek } from "../time";
import type { Activity, Agent, ArtKind, Campaign, DB, Lead, LocationId, Property, PropertyType, SpendEntry, Stage, Task, Text, Viewing } from "../types";
import { STAGES } from "../types";
import { getPack, type Pack } from "./pack";

export const STORAGE_VERSION = 2;
const L = (hy: string, ru: string, en: string): Text => ({ hy, ru, en });

const AGENTS: Agent[] = [
  { id: "aram", name: L("Արամ Պետրոսյան", "Арам Петросян", "Aram Petrosyan"), role: "owner", phone: "+374 00 100 100", email: "aram@example.com", active: true, color: 0, photo: "/images/team/aram.jpg" },
  { id: "lilit", name: L("Լիլիթ Հակոբյան", "Лилит Акопян", "Lilit Hakobyan"), role: "manager", phone: "+374 00 100 201", email: "lilit@example.com", active: true, color: 1, photo: "/images/team/lilit.jpg" },
  { id: "ani", name: L("Անի Գրիգորյան", "Ани Григорян", "Ani Grigoryan"), role: "agent", phone: "+374 00 100 202", email: "ani@example.com", active: true, color: 2, photo: "/images/team/ani.jpg" },
  { id: "narek", name: L("Նարեկ Սարգսյան", "Нарек Саргсян", "Narek Sargsyan"), role: "agent", phone: "+374 00 100 203", email: "narek@example.com", active: true, color: 3, photo: "/images/team/narek.jpg" },
  { id: "davit", name: L("Դավիթ Ավետիսյան", "Давид Аветисян", "Davit Avetisyan"), role: "agent", phone: "+374 00 100 204", email: "davit@example.com", active: true, color: 4, photo: "/images/team/davit.jpg" },
  { id: "mariam", name: L("Մարիամ Կարապետյան", "Мариам Карапетян", "Mariam Karapetyan"), role: "agent", phone: "+374 00 100 205", email: "mariam@example.com", active: true, color: 5, photo: "/images/team/mariam.jpg" },
];

/** Bundled DEMO photos (AI-generated, fictional places) in public/images/properties/<id>/<name>.jpg plus a -sm.jpg thumbnail. */
const PHOTOS: Record<string, string[]> = {
  "P-101": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-view"],
  "P-102": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-103": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-104": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-105": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-outside"],
  "P-106": ["01-facade", "02-interior", "03-interior"],
  "P-107": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-view"],
  "P-108": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-109": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-outside"],
  "P-110": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-111": ["01-facade", "02-office", "03-meeting", "04-parking"],
  "P-112": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-113": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
  "P-114": ["01-facade", "02-aerial", "03-road"],
  "P-115": ["01-facade", "02-living", "03-kitchen", "04-bedroom", "05-bath"],
};
/** Demo images of a seeded property: its photos, then the illustrated floor plan (no plan photos exist). */
export function demoImages(id: string, type: PropertyType): Property["images"] {
  const photos = (PHOTOS[id] ?? []).map((n, j) => ({ id: `${id}-ph${j}`, src: `/images/properties/${id}/${n}.jpg`, thumb: `/images/properties/${id}/${n}-sm.jpg`, demo: true }));
  if (!photos.length) return ART[type].map((art, j) => ({ id: `${id}-img${j}`, art }));
  return type === "land" ? photos : [...photos, { id: `${id}-plan`, art: "plan" as const }];
}
export const hasDemoPhotos = (id: string) => id in PHOTOS;
export const DEMO_AGENT_PHOTOS = new Set(["aram", "lilit", "ani", "narek", "davit", "mariam"]);

const ART: Record<PropertyType, ArtKind[]> = {
  apartment: ["facade", "living", "kitchen", "bedroom", "plan"],
  house: ["facade", "living", "view", "bedroom", "plan"],
  commercial: ["facade", "living", "plan"],
  land: ["view", "plan"],
  other: ["facade", "plan"],
};

type PSpec = Omit<Property, "createdAt" | "updatedAt" | "images" | "palette" | "source" | "owner"> & { created: number; owner: [Text, string, string?]; source?: Property["source"] };
const P: PSpec[] = [
  { id: "P-101", type: "apartment", deal: "sale", price: 168000, currency: "USD", city: "yerevan", district: "kentron", area: 96, rooms: 3, floor: 7, floors: 12, status: "available", agentId: "ani", created: -40,
    title: L("3 սենյականոց բնակարան Հյուսիսային պողոտայում", "3-комнатная квартира на Северном проспекте", "3-room apartment on Northern Avenue"),
    address: L("Հյուսիսային պողոտա 5", "Северный проспект, 5", "Northern Ave. 5"),
    description: L("Լուսավոր բնակարան նորակառույց շենքում՝ եվրովերանորոգմամբ, երկու պատշգամբով և ստորգետնյա ավտոկայանատեղիով։ Պատուհանները նայում են բակին, ուստի հանգիստ է։", "Светлая квартира в новостройке с евроремонтом, двумя балконами и подземным паркингом. Окна выходят во двор — тихо.", "Bright apartment in a new building with a modern renovation, two balconies and underground parking. The windows face the courtyard, so it is quiet."),
    owner: [L("Սամվել Գրիգորյան", "Самвел Григорян", "Samvel Grigoryan"), "+374 00 310 111"] },
  { id: "P-102", type: "apartment", deal: "sale", price: 89000, currency: "USD", city: "yerevan", district: "arabkir", area: 68, rooms: 2, floor: 4, floors: 9, status: "available", agentId: "narek", created: -35,
    title: L("2 սենյականոց բնակարան «Բարեկամություն» մետրոյի մոտ", "2-комнатная квартира у метро «Барекамутюн»", "2-room apartment near Barekamutyun metro"),
    address: L("Կոմիտասի պողոտա 38", "проспект Комитаса, 38", "Komitas Ave. 38"),
    description: L("Վերանորոգված բնակարան քարե շենքում՝ կահույքով և տեխնիկայով։ Մոտակայքում են դպրոցը, մանկապարտեզը և մետրոն։", "Отремонтированная квартира в каменном доме, с мебелью и техникой. Рядом школа, детский сад и метро.", "Renovated apartment in a stone building, with furniture and appliances. A school, a kindergarten and the metro are nearby."),
    owner: [L("Արմեն Սարգսյան", "Армен Саргсян", "Armen Sargsyan"), "+374 00 310 112"] },
  { id: "P-103", type: "apartment", deal: "rent", price: 450000, currency: "AMD", city: "yerevan", district: "kentron", area: 72, rooms: 2, floor: 5, floors: 10, status: "available", agentId: "ani", created: -20,
    title: L("Կահավորված 2 սենյականոց բնակարան Կասկադի մոտ", "Меблированная 2-комнатная квартира у Каскада", "Furnished 2-room apartment near the Cascade"),
    address: L("Թամանյան փողոց 12", "улица Таманяна, 12", "Tamanyan St. 12"),
    description: L("Ամբողջովին կահավորված՝ կենտրոնական ջեռուցմամբ և օդորակիչներով։ Հարմար է երկարաժամկետ վարձակալության համար, թույլատրվում են փոքր ընտանի կենդանիներ։", "Полностью меблирована, центральное отопление и кондиционеры. Подходит для долгосрочной аренды, можно с небольшими питомцами.", "Fully furnished, with central heating and air conditioning. Suited to a long-term let; small pets are welcome."),
    owner: [L("Գոհար Ավետիսյան", "Гоар Аветисян", "Gohar Avetisyan"), "+374 00 310 113"] },
  { id: "P-104", type: "apartment", deal: "rent", price: 260000, currency: "AMD", city: "yerevan", district: "arabkir", area: 45, rooms: 1, floor: 3, floors: 14, status: "rented", agentId: "mariam", created: -30,
    title: L("Ստուդիա նորակառույց շենքում, Արաբկիր", "Студия в новостройке, Арабкир", "Studio in a new building, Arabkir"),
    address: L("Կիևյան փողոց 7", "улица Киевяна, 7", "Kievyan St. 7"),
    description: L("Կոմպակտ ստուդիա՝ ժամանակակից խոհանոցով և լվացքի մեքենայով։ Շենքն ունի վերելակ և անվտանգության ծառայություն։", "Компактная студия с современной кухней и стиральной машиной. В доме лифт и охрана.", "Compact studio with a modern kitchen and a washing machine. The building has a lift and security."),
    owner: [L("Հասմիկ Պետրոսյան", "Асмик Петросян", "Hasmik Petrosyan"), "+374 00 310 114"] },
  { id: "P-105", type: "house", deal: "sale", price: 285000, currency: "USD", city: "yerevan", district: "avan", area: 240, rooms: 5, floors: 2, status: "available", agentId: "davit", created: -45,
    title: L("Երկհարկանի առանձնատուն այգիով, Ավան", "Двухэтажный дом с садом в Аване", "Two-storey house with a garden in Avan"),
    address: L("Ավան, Հովսեփ Էմինի փողոց 14", "Аван, улица Овсепа Эмина, 14", "Hovsep Emin St. 14, Avan"),
    description: L("Առանձնատուն 600 մ² հողամասով, մրգատու այգով, ավտոտնակով և բուխարիով։ Հանգիստ թաղամաս է, մինչև կենտրոն՝ 15 րոպե։", "Дом на участке 600 м², фруктовый сад, гараж и камин. Тихий район, 15 минут до центра.", "House on a 600 m² plot with a fruit garden, a garage and a fireplace. A quiet neighbourhood, 15 minutes from the centre."),
    owner: [L("Վարդան Մկրտչյան", "Вардан Мкртчян", "Vardan Mkrtchyan"), "+374 00 310 115"] },
  { id: "P-106", type: "commercial", deal: "rent", price: 1200000, currency: "AMD", city: "yerevan", district: "kentron", area: 120, floor: 1, floors: 9, status: "available", agentId: "lilit", created: -25,
    title: L("Առևտրային տարածք Աբովյան փողոցում", "Торговое помещение на улице Абовяна", "Street-front retail space on Abovyan St."),
    address: L("Աբովյան փողոց 21", "улица Абовяна, 21", "Abovyan St. 21"),
    description: L("Առաջին հարկ՝ առանձին մուտքով և փողոցին նայող լայն ցուցափեղկերով։ Հարմար է սրճարանի, խանութի կամ գրասենյակի համար։", "Первый этаж, отдельный вход и большие витрины на улицу. Подойдёт под кафе, магазин или офис.", "Ground floor with a separate entrance and large street-facing windows. Suits a café, a shop or an office."),
    owner: [L("Գառնիկ Հարությունյան", "Гарник Арутюнян", "Garnik Harutyunyan"), "+374 00 310 116"] },
  { id: "P-107", type: "apartment", deal: "sale", price: 98000, currency: "USD", city: "yerevan", district: "davtashen", area: 84, rooms: 3, floor: 9, floors: 16, status: "reserved", agentId: "narek", created: -28,
    title: L("3 սենյականոց բնակարան տեսարանով, Դավթաշեն", "3-комнатная квартира с видом, Давташен", "3-room apartment with a view, Davtashen"),
    address: L("Դավթաշեն, 3-րդ թաղամաս, 22 շենք", "Давташен, 3-й квартал, дом 22", "Davtashen 3rd district, bldg 22"),
    description: L("Բնակարան Արարատի տեսարանով՝ նոր վերանորոգմամբ և ինքնավար ջեռուցմամբ։ Բակում խաղահրապարակ կա։", "Квартира с видом на Арарат, свежий ремонт, автономное отопление. Во дворе детская площадка.", "Apartment with a view of Mount Ararat, freshly renovated, with its own heating. There is a playground in the courtyard."),
    owner: [L("Աշոտ Հակոբյան", "Ашот Акопян", "Ashot Hakobyan"), "+374 00 310 117"] },
  { id: "P-108", type: "apartment", deal: "sale", price: 72000, currency: "USD", city: "yerevan", district: "ajapnyak", area: 61, rooms: 2, floor: 6, floors: 9, status: "sold", agentId: "davit", created: -50,
    title: L("2 սենյականոց բնակարան, Աջափնյակ", "2-комнатная квартира, Аджапняк", "2-room apartment, Ajapnyak"),
    address: L("Մարգարյան փողոց 17", "улица Маргаряна, 17", "Margaryan St. 17"),
    description: L("Քարե շենք, մեծ պատշգամբ, լավ վիճակ։ Մոտակայքում են սուպերմարկետն ու հանրային տրանսպորտը։", "Каменный дом, большой балкон, хорошее состояние. Рядом супермаркет и общественный транспорт.", "Stone building, a large balcony, good condition. A supermarket and public transport are nearby."),
    owner: [L("Կարինե Մնացականյան", "Карине Мнацаканян", "Karine Mnatsakanyan"), "+374 00 310 118"] },
  { id: "P-109", type: "house", deal: "sale", price: 210000, currency: "USD", city: "tsaghkadzor", area: 180, rooms: 4, floors: 2, status: "available", agentId: "mariam", created: -32,
    title: L("Շալե ոճի առանձնատուն Ծաղկաձորում", "Дом в стиле шале в Цахкадзоре", "Chalet-style house in Tsaghkadzor"),
    address: L("Ծաղկաձոր, Օրբելի եղբայրների փողոց 9", "Цахкадзор, улица братьев Орбели, 9", "Orbeli Brothers St. 9, Tsaghkadzor"),
    description: L("Փայտե ինտերիեր, բուխարի և տեսարան դեպի լեռները։ Ճոպանուղուց 5 րոպե է։ Հարմար է թե՛ մշտական բնակության, թե՛ վարձակալության համար։", "Деревянный интерьер, камин и вид на горы. 5 минут до канатной дороги. Подходит и для жизни, и для сдачи в аренду.", "Wooden interior, a fireplace and mountain views, five minutes from the ropeway. Works as a home or as a rental."),
    owner: [L("Տիգրան Սահակյան", "Тигран Саакян", "Tigran Sahakyan"), "+374 00 310 119"] },
  { id: "P-110", type: "apartment", deal: "rent", price: 350000, currency: "AMD", city: "yerevan", district: "malatia", area: 90, rooms: 3, floor: 4, floors: 9, status: "available", agentId: "mariam", created: -10,
    title: L("Ընդարձակ 3 սենյականոց բնակարան, Մալաթիա-Սեբաստիա", "Просторная 3-комнатная квартира, Малатия-Себастия", "Spacious 3-room apartment, Malatia-Sebastia"),
    address: L("Սեբաստիա փողոց 44", "улица Себастия, 44", "Sebastia St. 44"),
    description: L("Երեք առանձին սենյակ, երկու սանհանգույց և կահավորված խոհանոց։ Հարմար է ընտանիքի համար։", "Три изолированные комнаты, два санузла и меблированная кухня. Удобно для семьи.", "Three separate rooms, two bathrooms and a furnished kitchen. Good for a family."),
    owner: [L("Նարինե Հովսեփյան", "Нарине Овсепян", "Narine Hovsepyan"), "+374 00 220 122", "L-1022"] },
  { id: "P-111", type: "commercial", deal: "sale", price: 240000, currency: "USD", city: "yerevan", district: "shengavit", area: 210, floor: 2, floors: 4, status: "available", agentId: "lilit", created: -38,
    title: L("Գրասենյակային հարկ ավտոկայանատեղիով, Շենգավիթ", "Офисный этаж с парковкой, Шенгавит", "Office floor with parking, Shengavit"),
    address: L("Արշակունյաց պողոտա 63", "проспект Аршакуняц, 63", "Arshakunyats Ave. 63"),
    description: L("Բաց տարածք և երեք առանձին կաբինետ, խորհրդակցությունների սենյակ և 6 ավտոկայանատեղի։", "Открытое пространство и три кабинета, переговорная и 6 парковочных мест.", "An open-plan area plus three private offices, a meeting room and six parking spaces."),
    owner: [L("«Հրազդան Ինվեստ» ՍՊԸ", "ООО «Раздан Инвест»", "Hrazdan Invest LLC"), "+374 00 310 121"] },
  { id: "P-112", type: "apartment", deal: "sale", price: 115000, currency: "USD", city: "yerevan", district: "nor_nork", area: 118, rooms: 4, floor: 11, floors: 14, status: "available", agentId: "ani", created: -26,
    title: L("4 սենյականոց բնակարան, Նոր Նորք", "4-комнатная квартира, Нор Норк", "4-room apartment, Nor Nork"),
    address: L("Գայի պողոտա 15", "проспект Гая, 15", "Gai Ave. 15"),
    description: L("Մեծ ընտանիքի համար՝ չորս սենյակ, խոհանոց-ճաշասենյակ և երկու պատշգամբ։ Շենքը կառուցվել է 2019 թվականին։", "Для большой семьи: четыре комнаты, кухня-столовая и два балкона. Дом 2019 года.", "Made for a large family: four rooms, a kitchen-diner and two balconies. The building dates from 2019."),
    owner: [L("Սերգեյ Աբգարյան", "Сергей Абгарян", "Sergey Abgaryan"), "+374 00 310 122"] },
  { id: "P-113", type: "apartment", deal: "rent", price: 300000, currency: "AMD", city: "yerevan", district: "kentron", area: 50, rooms: 1, floor: 8, floors: 12, status: "available", agentId: "narek", created: -42,
    title: L("1 սենյականոց բնակարան Հանրապետության հրապարակի մոտ", "1-комнатная квартира у площади Республики", "1-room apartment near Republic Square"),
    address: L("Նալբանդյան փողոց 28", "улица Налбандяна, 28", "Nalbandyan St. 28"),
    description: L("Կոմպակտ և լուսավոր բնակարան՝ կահույքով։ Իդեալական է մեկ կամ երկու հոգու համար։", "Компактная и светлая квартира с мебелью. Идеальна для одного-двух человек.", "Compact, bright and furnished. Ideal for one or two people."),
    owner: [L("Նունե Կարապետյան", "Нуне Карапетян", "Nune Karapetyan"), "+374 00 310 123"] },
  { id: "P-114", type: "land", deal: "sale", price: 65000, currency: "USD", city: "abovyan", area: 1200, status: "available", agentId: "davit", created: -3,
    title: L("Հողատարածք կառուցապատման համար, Աբովյան", "Участок под застройку, Абовян", "Building plot, Abovyan"),
    address: L("Աբովյան, Երևանյան խճուղի", "Абовян, Ереванское шоссе", "Yerevan highway, Abovyan"),
    description: L("Հարթ հողամաս՝ ջրի, գազի և էլեկտրականության հասանելիությամբ։ Հարմար է առանձնատան կառուցման համար։", "Ровный участок, есть доступ к воде, газу и электричеству. Подходит для строительства дома.", "A level plot with water, gas and electricity available. Suits a private house."),
    owner: [L("Գոռ Համբարձումյան", "Гор Амбарцумян", "Gor Hambardzumyan"), "+374 00 220 117", "L-1017"] },
  { id: "P-115", type: "apartment", deal: "sale", price: 140000, currency: "USD", city: "yerevan", district: "arabkir", area: 102, rooms: 3, floor: 5, floors: 10, status: "sold", agentId: "ani", created: -48,
    title: L("3 սենյականոց բնակարան Կոմիտասի պողոտայում", "3-комнатная квартира на проспекте Комитаса", "3-room apartment on Komitas Ave."),
    address: L("Կոմիտասի պողոտա 52", "проспект Комитаса, 52", "Komitas Ave. 52"),
    description: L("Դիզայներական վերանորոգում, երկկողմանի դասավորություն և տաք հատակ։", "Дизайнерский ремонт, двусторонняя планировка и тёплые полы.", "Designer renovation, a dual-aspect layout and underfloor heating."),
    owner: [L("Գևորգ Մանուկյան", "Геворг Манукян", "Gevorg Manukyan"), "+374 00 310 125"] },
];

type LSpec = {
  id: string; name: Text; phone: string; email?: string; type: Lead["clientType"]; source: Lead["source"]; agent?: string;
  /** received at day offset + time, or `biz` working minutes ago */
  day?: number; hm?: string; biz?: number;
  stage: Stage; resp?: number; manual?: boolean;
  req: Lead["req"]; matches?: string[];
  deal?: { p: string; value: number; actual?: number; closed?: number; close?: number };
  lost?: { reason: NonNullable<Lead["deal"]["lostReason"]>; closed: number; from: Stage };
  notes?: Text[];
};
const usd = (min: number, max: number) => ({ currency: "USD" as const, budgetMin: min, budgetMax: max });
const amd = (min: number, max: number) => ({ currency: "AMD" as const, budgetMin: min, budgetMax: max });
const loc = (...l: LocationId[]) => l;
const LEADS: LSpec[] = [
  { id: "L-1001", name: L("Քրիստինե Սահակյան", "Кристине Саакян", "Kristine Sahakyan"), phone: "+374 00 220 101", type: "renter", source: "phone", agent: "mariam", day: -38, hm: "11:20", stage: "lost", resp: 25, manual: true,
    req: { deal: "rent", types: ["apartment"], locations: loc("kentron"), ...amd(220000, 270000), roomsMin: 1, roomsMax: 2, areaMin: 40, areaMax: 60 }, matches: ["P-113"], lost: { reason: "budget", closed: -30, from: "viewing" } },
  { id: "L-1002", name: L("Վահե Խաչատրյան", "Ваге Хачатрян", "Vahe Khachatryan"), phone: "+374 00 220 102", email: "vahe.kh@example.com", type: "buyer", source: "instagram", agent: "narek", day: -30, hm: "15:05", stage: "lost", resp: 11,
    req: { deal: "sale", types: ["apartment"], locations: loc("arabkir", "kentron"), ...usd(80000, 95000), roomsMin: 2, roomsMax: 2, areaMin: 60, areaMax: 75 }, matches: ["P-102"], lost: { reason: "bought_elsewhere", closed: -12, from: "viewing" } },
  { id: "L-1003", name: L("Աստղիկ Պողոսյան", "Астхик Погосян", "Astghik Poghosyan"), phone: "+374 00 220 103", email: "astghik@example.com", type: "buyer", source: "referral", agent: "ani", day: -34, hm: "10:40", stage: "won", resp: 6,
    req: { deal: "sale", types: ["apartment"], locations: loc("arabkir"), ...usd(130000, 150000), roomsMin: 3, roomsMax: 3, areaMin: 90, areaMax: 110 }, matches: ["P-115"], deal: { p: "P-115", value: 140000, actual: 1050000, closed: -24 } },
  { id: "L-1004", name: L("Հայկ Թորոսյան", "Айк Торосян", "Hayk Torosyan"), phone: "+374 00 220 104", type: "buyer", source: "website", agent: "davit", day: -27, hm: "12:15", stage: "won", resp: 28,
    req: { deal: "sale", types: ["apartment"], locations: loc("ajapnyak", "davtashen"), ...usd(65000, 75000), roomsMin: 2, roomsMax: 2, areaMin: 55, areaMax: 70 }, matches: ["P-108"], deal: { p: "P-108", value: 71000, actual: 550000, closed: -16 } },
  { id: "L-1005", name: L("Լուսինե Մարտիրոսյան", "Лусине Мартиросян", "Lusine Martirosyan"), phone: "+374 00 220 105", email: "lusine.m@example.com", type: "renter", source: "listam", agent: "mariam", day: -20, hm: "16:30", stage: "won", resp: 14,
    req: { deal: "rent", types: ["apartment"], locations: loc("arabkir"), ...amd(220000, 280000), roomsMin: 1, roomsMax: 1, areaMin: 35, areaMax: 50 }, matches: ["P-104"], deal: { p: "P-104", value: 260000, actual: 130000, closed: -9 } },
  { id: "L-1006", name: L("Արթուր Միրզոյան", "Артур Мирзоян", "Artur Mirzoyan"), phone: "+374 00 220 106", type: "buyer", source: "meta", agent: "narek", day: -22, hm: "10:05", stage: "reserved", resp: 9,
    req: { deal: "sale", types: ["apartment"], locations: loc("davtashen", "arabkir"), ...usd(90000, 100000), roomsMin: 3, roomsMax: 3, areaMin: 80, areaMax: 95 }, matches: ["P-107"], deal: { p: "P-107", value: 96000, close: 10 },
    notes: [L("Կանխավճարը՝ 2 000 $, վճարված է։ Նոտարի մոտ այց է ամրագրված։", "Задаток 2 000 $ внесён. Нотариус забронирован.", "A $2,000 deposit has been paid. The notary appointment is booked.")] },
  { id: "L-1007", name: L("Մարինե Գալստյան", "Марине Галстян", "Marine Galstyan"), phone: "+374 00 220 107", email: "marine@example.com", type: "buyer", source: "website", agent: "lilit", day: -18, hm: "11:45", stage: "negotiation", resp: 10,
    req: { deal: "sale", types: ["commercial"], locations: loc("shengavit", "erebuni"), ...usd(200000, 250000), areaMin: 180, areaMax: 240 }, matches: ["P-111"], deal: { p: "P-111", value: 230000, close: 21 } },
  { id: "L-1008", name: L("Սուրեն Ավագյան", "Сурен Авагян", "Suren Avagyan"), phone: "+374 00 220 108", type: "buyer", source: "website", agent: "narek", day: -16, hm: "14:20", stage: "negotiation", resp: 13,
    req: { deal: "sale", types: ["apartment"], locations: loc("nor_nork", "avan"), ...usd(100000, 120000), roomsMin: 4, roomsMax: 4, areaMin: 100, areaMax: 130 }, matches: ["P-112"], deal: { p: "P-112", value: 112000, close: 14 },
    notes: [L("Առաջարկել է 108 000 $, սեփականատերը ուզում է 115 000 $։ Փորձում ենք համաձայնվել մոտ 112 000 $-ի շուրջ։", "Предложил 108 000 $, собственник хочет 115 000 $. Ищем компромисс около 112 000 $.", "Offered $108,000; the owner wants $115,000. We are working towards about $112,000.")] },
  { id: "L-1009", name: L("Արսեն Մելքոնյան", "Арсен Мелконян", "Arsen Melkonyan"), phone: "+374 00 220 109", email: "arsen.m@example.com", type: "buyer", source: "referral", agent: "davit", day: -12, hm: "09:50", stage: "viewing", resp: 34,
    req: { deal: "sale", types: ["house"], locations: loc("avan", "tsaghkadzor"), ...usd(200000, 300000), roomsMin: 4, roomsMax: 6, areaMin: 160, areaMax: 260 }, matches: ["P-109", "P-105"],
    notes: [L("Ծաղկաձորի տունը դուր է գալիս, բայց մտահոգված է ձմռանը ճանապարհի վիճակով։", "Дом в Цахкадзоре нравится, но беспокоит дорога зимой.", "Likes the Tsaghkadzor house but is worried about the road in winter.")] },
  { id: "L-1010", name: L("Գայանե Թորոսյան", "Гаяне Торосян", "Gayane Torosyan"), phone: "+374 00 220 110", type: "renter", source: "website", agent: "mariam", day: -9, hm: "13:10", stage: "viewing", resp: 16,
    req: { deal: "rent", types: ["apartment"], locations: loc("kentron"), ...amd(380000, 480000), roomsMin: 2, roomsMax: 2, areaMin: 60, areaMax: 80 }, matches: ["P-103"] },
  { id: "L-1011", name: L("Կարեն Ասատրյան", "Карен Асатрян", "Karen Asatryan"), phone: "+374 00 220 111", email: "karen.a@example.com", type: "buyer", source: "meta", agent: "ani", day: -8, hm: "10:30", stage: "viewing", resp: 5,
    req: { deal: "sale", types: ["apartment"], locations: loc("kentron"), ...usd(150000, 180000), roomsMin: 3, roomsMax: 3, areaMin: 90, areaMax: 110, notes: L("Բարձր հարկ, ավտոկայանատեղի", "Высокий этаж, парковка", "High floor, parking") }, matches: ["P-101"],
    notes: [L("Նախընտրում է բարձր հարկ, անհրաժեշտ է ավտոկայանատեղի։ Բանկից հիփոթեքի նախնական հաստատում ունի։", "Предпочитает высокий этаж, нужна парковка. Есть предварительное одобрение ипотеки.", "Prefers a high floor and needs parking. Has a pre-approved mortgage.")] },
  { id: "L-1012", name: L("Նարե Ղազարյան", "Наре Казарян", "Nare Ghazaryan"), phone: "+374 00 220 112", type: "buyer", source: "listam", agent: "davit", day: -7, hm: "17:40", stage: "matched", resp: 22,
    req: { deal: "sale", types: ["apartment"], locations: loc("arabkir", "kentron", "nor_nork"), ...usd(100000, 150000), roomsMin: 3, roomsMax: 4, areaMin: 90, areaMax: 120 }, matches: ["P-112"] },
  { id: "L-1013", name: L("Հովհաննես Սիմոնյան", "Ованес Симонян", "Hovhannes Simonyan"), phone: "+374 00 220 113", type: "renter", source: "phone", agent: "narek", day: -6, hm: "12:00", stage: "viewing", resp: 4, manual: true,
    req: { deal: "rent", types: ["apartment"], locations: loc("kentron"), ...amd(250000, 320000), roomsMin: 1, roomsMax: 2, areaMin: 40, areaMax: 60 }, matches: ["P-113"] },
  { id: "L-1014", name: L("Սոնա Դանիելյան", "Сона Даниелян", "Sona Danielyan"), phone: "+374 00 220 114", email: "sona.d@example.com", type: "buyer", source: "instagram", agent: "narek", day: -5, hm: "11:15", stage: "matched", resp: 12,
    req: { deal: "sale", types: ["apartment"], locations: loc("arabkir", "kentron"), ...usd(80000, 95000), roomsMin: 2, roomsMax: 2, areaMin: 60, areaMax: 75 }, matches: ["P-102"] },
  { id: "L-1015", name: L("Լևոն Աբրահամյան", "Левон Абраамян", "Levon Abrahamyan"), phone: "+374 00 220 115", email: "levon@example.com", type: "renter", source: "meta", agent: "lilit", day: -4, hm: "15:40", stage: "qualified", resp: 8,
    req: { deal: "rent", types: ["commercial"], locations: loc("kentron"), ...amd(900000, 1300000), areaMin: 90, areaMax: 150, notes: L("Սրճարանի համար, պետք է եռաֆազ հոսանք և տեռաս", "Под кофейню: нужна трёхфазная сеть и терраса", "For a coffee shop: needs three-phase power and a terrace") },
    notes: [L("Բացում է սրճարան։ Անհրաժեշտ է եռաֆազ հոսանք և ամառային տեռասի հնարավորություն։", "Открывает кофейню. Нужна трёхфазная сеть и возможность летней террасы.", "Opening a coffee shop. Needs three-phase power and room for a summer terrace.")] },
  { id: "L-1016", name: L("Տաթևիկ Միրզոյան", "Татевик Мирзоян", "Tatevik Mirzoyan"), phone: "+374 00 220 116", type: "buyer", source: "website", agent: "ani", day: -4, hm: "10:20", stage: "qualified", resp: 7,
    req: { deal: "sale", types: ["house"], locations: loc("avan", "tsaghkadzor", "abovyan"), ...usd(180000, 260000), roomsMin: 4, roomsMax: 5, areaMin: 150, areaMax: 220 } },
  { id: "L-1017", name: L("Գոռ Համբարձումյան", "Гор Амбарцумян", "Gor Hambardzumyan"), phone: "+374 00 220 117", type: "seller", source: "referral", agent: "davit", day: -3, hm: "12:30", stage: "contacted", resp: 19,
    req: { deal: "sale", types: ["land"], locations: loc("abovyan"), currency: "USD" } },
  { id: "L-1018", name: L("Անահիտ Վարդանյան", "Анаит Варданян", "Anahit Vardanyan"), phone: "+374 00 220 118", type: "renter", source: "listam", agent: "mariam", day: -2, hm: "16:10", stage: "contacted", resp: 17,
    req: { deal: "rent", types: ["apartment"], locations: loc("malatia", "ajapnyak", "davtashen"), ...amd(280000, 380000), roomsMin: 3, roomsMax: 3, areaMin: 75, areaMax: 95 } },
  { id: "L-1019", name: L("Ռուբեն Զաքարյան", "Рубен Закарян", "Ruben Zakaryan"), phone: "+374 00 220 119", email: "ruben.z@example.com", type: "buyer", source: "meta", agent: "narek", day: -1, hm: "11:00", stage: "contacted", resp: 9,
    req: { deal: "sale", types: ["apartment"], locations: loc("nor_nork", "avan"), ...usd(95000, 120000), roomsMin: 3, roomsMax: 4, areaMin: 95, areaMax: 125 } },
  { id: "L-1020", name: L("Մանե Ստեփանյան", "Мане Степанян", "Mane Stepanyan"), phone: "+374 00 220 120", type: "renter", source: "instagram", agent: "ani", biz: 34, stage: "new",
    req: { deal: "rent", types: ["apartment"], locations: loc("kentron", "arabkir"), ...amd(300000, 480000), roomsMin: 2, roomsMax: 2, areaMin: 60, areaMax: 80 } },
  { id: "L-1021", name: L("Էդգար Եղիազարյան", "Эдгар Егиазарян", "Edgar Yeghiazaryan"), phone: "+374 00 220 121", email: "edgar.y@example.com", type: "buyer", source: "website", biz: 9, stage: "new",
    req: { deal: "sale", types: ["apartment"], locations: loc("kentron", "arabkir"), ...usd(120000, 170000), roomsMin: 3, roomsMax: 3, areaMin: 85, areaMax: 110 } },
  { id: "L-1022", name: L("Նարինե Հովսեփյան", "Нарине Овсепян", "Narine Hovsepyan"), phone: "+374 00 220 122", type: "landlord", source: "referral", agent: "mariam", day: -11, hm: "14:00", stage: "qualified", resp: 15, manual: true,
    req: { deal: "rent", types: ["apartment"], locations: loc("malatia"), currency: "AMD" } },
];

type VSpec = { id: string; lead: string; p: string; agent: string; when: (now: number) => number; status: Viewing["status"]; result?: Viewing["result"]; note?: Text; next?: Text; dur?: number };
const VIEWINGS: VSpec[] = [
  { id: "V-201", lead: "L-1011", p: "P-101", agent: "ani", when: (n) => nextSlot(n, 1.5), status: "confirmed", note: L("Հաճախորդը կգա կնոջ հետ", "Клиент придёт с женой", "The client is coming with his wife") },
  { id: "V-202", lead: "L-1010", p: "P-103", agent: "mariam", when: (n) => nextSlot(n, 3.5), status: "scheduled" },
  { id: "V-203", lead: "L-1009", p: "P-105", agent: "davit", when: (n) => at(n, 1, "12:00"), status: "confirmed", dur: 60 },
  { id: "V-204", lead: "L-1009", p: "P-109", agent: "davit", when: (n) => at(n, -5, "15:00"), status: "completed", result: "thinking", dur: 90,
    note: L("Ճանապարհը Ծաղկաձոր՝ 50 րոպե", "Дорога до Цахкадзора — 50 минут", "50 minutes' drive to Tsaghkadzor"),
    next: L("Ցույց տալ Ավանի տունը", "Показать дом в Аване", "Show the Avan house") },
  { id: "V-205", lead: "L-1008", p: "P-112", agent: "ani", when: (n) => at(n, -6, "17:30"), status: "completed", result: "offer", next: L("Փոխանցել առաջարկը սեփականատիրոջը", "Передать предложение собственнику", "Pass the offer to the owner") },
  { id: "V-206", lead: "L-1007", p: "P-111", agent: "lilit", when: (n) => at(n, -7, "11:00"), status: "completed", result: "offer", dur: 60 },
  { id: "V-207", lead: "L-1006", p: "P-107", agent: "narek", when: (n) => at(n, -12, "16:00"), status: "completed", result: "interested" },
  { id: "V-208", lead: "L-1005", p: "P-104", agent: "mariam", when: (n) => at(n, -14, "18:00"), status: "completed", result: "offer" },
  { id: "V-209", lead: "L-1004", p: "P-108", agent: "davit", when: (n) => at(n, -22, "12:30"), status: "completed", result: "offer" },
  { id: "V-210", lead: "L-1003", p: "P-115", agent: "ani", when: (n) => at(n, -30, "14:00"), status: "completed", result: "offer" },
  { id: "V-211", lead: "L-1002", p: "P-102", agent: "narek", when: (n) => at(n, -20, "17:00"), status: "completed", result: "not_interested", note: L("Ցածր առաստաղներ, չհավանեց", "Низкие потолки, не понравилось", "Low ceilings; didn't like it") },
  { id: "V-212", lead: "L-1001", p: "P-113", agent: "mariam", when: (n) => at(n, -33, "13:00"), status: "no_show" },
  { id: "V-213", lead: "L-1013", p: "P-113", agent: "narek", when: (n) => at(n, -2, "16:00"), status: "cancelled", note: L("Հաճախորդը խնդրեց տեղափոխել", "Клиент попросил перенести", "The client asked to move it") },
  { id: "V-214", lead: "L-1013", p: "P-113", agent: "narek", when: (n) => at(n, 3, "18:00"), status: "rescheduled" },
];

type TSpec = { id: string; title: Text; agent: string; due: (now: number) => number; lead?: string; p?: string; v?: string; done?: (now: number) => number };
const later = (now: number, h: number) => Math.min(at(now, 0, "23:00"), Math.max(now + 40 * MIN, at(now, 0, `${h}:00`)));
const TASKS: TSpec[] = [
  { id: "T-301", title: L("Ուղարկել Հյուսիսային պողոտայի բնակարանի հատակագիծը", "Отправить планировку квартиры на Северном проспекте", "Send the floor plan of the Northern Ave. apartment"), agent: "ani", due: (n) => later(n, 13), lead: "L-1011", p: "P-101", v: "V-201" },
  { id: "T-302", title: L("Հաստատել վաղվա դիտման ժամը", "Подтвердить время завтрашнего показа", "Confirm tomorrow's viewing time"), agent: "davit", due: (n) => later(n, 17), lead: "L-1009", v: "V-203" },
  { id: "T-303", title: L("Զանգել Սուրենին սեփականատիրոջ հակաառաջարկով", "Позвонить Сурену со встречным предложением собственника", "Call Suren with the owner's counter-offer"), agent: "narek", due: (n) => at(n, -1, "16:00"), lead: "L-1008", p: "P-112" },
  { id: "T-304", title: L("Պատրաստել առքուվաճառքի պայմանագրի նախագիծը", "Подготовить проект договора купли-продажи", "Prepare the purchase agreement draft"), agent: "lilit", due: (n) => at(n, 2, "12:00"), lead: "L-1007", p: "P-111" },
  { id: "T-305", title: L("Ստանալ կանխավճարի անդորրագիրը և անձնագրի պատճենը", "Получить расписку о задатке и копию паспорта", "Collect the deposit receipt and a passport copy"), agent: "narek", due: (n) => at(n, 3, "11:00"), lead: "L-1006", p: "P-107" },
  { id: "T-306", title: L("Առաջարկել դիտում Կոմիտասի բնակարանում", "Предложить показ квартиры на Комитаса", "Offer a viewing of the Komitas apartment"), agent: "narek", due: (n) => at(n, 1, "11:00"), lead: "L-1014", p: "P-102" },
  { id: "T-307", title: L("Ուղարկել Ավանի և Ծաղկաձորի տների ընտրանին", "Отправить подборку домов в Аване и Цахкадзоре", "Send a selection of houses in Avan and Tsaghkadzor"), agent: "ani", due: (n) => at(n, -2, "12:00"), lead: "L-1016" },
  { id: "T-308", title: L("Համաձայնեցնել առևտրային տարածքի դիտման ժամը", "Согласовать время показа торгового помещения", "Agree a viewing time for the retail space"), agent: "lilit", due: (n) => at(n, 1, "15:00"), lead: "L-1015", p: "P-106" },
  { id: "T-309", title: L("Լուսանկարել հողատարածքը", "Сфотографировать участок", "Photograph the land plot"), agent: "davit", due: (n) => at(n, 4, "11:00"), lead: "L-1017", p: "P-114" },
  { id: "T-310", title: L("Թարմացնել բնակարանի լուսանկարները", "Обновить фотографии квартиры", "Refresh the apartment photos"), agent: "mariam", due: (n) => at(n, 5, "12:00"), lead: "L-1022", p: "P-110" },
  { id: "T-311", title: L("Զանգել Մանեին և ճշտել պահանջները", "Позвонить Мане и уточнить требования", "Call Mane and confirm her requirements"), agent: "ani", due: (n) => n - 20 * MIN, lead: "L-1020" },
  { id: "T-312", title: L("Հանձնել բանալիները և ստորագրել ակտը", "Передать ключи и подписать акт", "Hand over the keys and sign the handover act"), agent: "mariam", due: (n) => at(n, -9, "11:00"), lead: "L-1005", p: "P-104", done: (n) => at(n, -9, "12:10") },
  { id: "T-313", title: L("Նոտարական գործարք", "Сделка у нотариуса", "Notary appointment"), agent: "davit", due: (n) => at(n, -16, "15:00"), lead: "L-1004", p: "P-108", done: (n) => at(n, -16, "16:20") },
  { id: "T-314", title: L("Ուղարկել Ծաղկաձորի տան բրոշյուրը", "Отправить буклет дома в Цахкадзоре", "Send the Tsaghkadzor house brochure"), agent: "davit", due: (n) => at(n, -5, "18:00"), lead: "L-1009", p: "P-109", v: "V-204", done: (n) => at(n, -5, "17:40") },
  { id: "T-315", title: L("Ստուգել բնակարանի սեփականության փաստաթղթերը", "Проверить документы о собственности", "Check the ownership documents"), agent: "narek", due: (n) => at(n, -11, "12:00"), lead: "L-1006", p: "P-107", done: (n) => at(n, -11, "11:30") },
];

const CAMPAIGNS: Campaign[] = [
  { id: "meta", name: L("Meta Ads — նոր հայտարարություններ", "Meta Ads — новые объекты", "Meta Ads — new listings"), source: "meta" },
  { id: "google", name: L("Google Ads — կայք", "Google Ads — сайт", "Google Ads — website"), source: "website" },
  { id: "listam", name: L("List.am — պրեմիում հայտարարություններ", "List.am — премиум-объявления", "List.am — premium listings"), source: "listam" },
];
const WEEKLY = { meta: [32000, 30000, 35000, 28000, 34000, 31000, 33000, 30000], google: [20000, 18000, 22000, 20000, 19000, 21000, 20000, 18000], listam: [12000, 12000, 12000, 12000, 15000, 15000, 15000, 15000] };

let actSeq = 0;
const act = (a: Omit<Activity, "id">): Activity => ({ id: `A-${++actSeq}`, ...a });

/** The seeded clients, viewings and tasks, re-pointed at an agency pack's listings (see ./pack.ts). */
function packSpecs(pack: Pack) {
  const map = (id: string) => (id in pack.propertyMap ? pack.propertyMap[id] : id);
  const leads: LSpec[] = LEADS.map((s) => {
    const patch = pack.leads?.[s.id];
    const p = s.deal ? map(s.deal.p) : null;
    const deal = s.deal && p ? { ...s.deal, p, value: patch?.deal?.value ?? s.deal.value, actual: patch?.deal?.actual ?? s.deal.actual } : undefined;
    return {
      ...s, type: patch?.clientType ?? s.type, req: patch?.req ?? s.req, notes: patch?.notes ?? s.notes, deal,
      matches: (s.matches ?? []).map(map).filter((x): x is string => !!x),
    };
  });
  const viewings: VSpec[] = VIEWINGS.flatMap((v) => {
    const p = map(v.p);
    const patch = pack.viewings?.[v.id];
    return p ? [{ ...v, p, note: patch?.notes ?? v.note, next: patch?.nextAction ?? v.next }] : [];
  });
  const tasks: TSpec[] = TASKS.flatMap((t) => {
    const p = t.p ? map(t.p) : undefined;
    if (p === null) return [];
    return [{ ...t, p, title: pack.tasks?.[t.id]?.title ?? t.title }];
  });
  return { leads, viewings, tasks };
}

export function createDemoDB(now: number, pack: Pack | null = getPack()): DB {
  actSeq = 0;
  const { leads: LEAD_SPECS, viewings: VIEWING_SPECS, tasks: TASK_SPECS } = pack ? packSpecs(pack) : { leads: LEADS, viewings: VIEWINGS, tasks: TASKS };
  const properties: Property[] = pack
    ? pack.properties.map(({ created, ...p }) => {
        const createdAt = at(now, created, "10:00");
        return { ...p, createdAt, updatedAt: createdAt };
      })
    : P.map((p, i) => {
    const { created, owner, ...rest } = p;
    const createdAt = at(now, created, "10:00");
    return {
      ...rest,
      source: p.source ?? (["owner", "referral", "website", "owner", "partner"] as const)[i % 5],
      owner: { name: owner[0], phone: owner[1], leadId: owner[2] },
      createdAt,
      updatedAt: createdAt,
      images: demoImages(p.id, p.type),
      palette: i % 6,
    };
  });

  const viewings: Viewing[] = VIEWING_SPECS.map((v) => {
    const start = v.when(now);
    return {
      id: v.id, leadId: v.lead, propertyId: v.p, agentId: v.agent, start, duration: v.dur ?? 45, status: v.status, notes: v.note,
      result: v.result, nextAction: v.next, createdAt: Math.min(start - 2 * DAY, now - 3 * HOUR),
    };
  });

  const tasks: Task[] = TASK_SPECS.map((s) => ({
    id: s.id, title: s.title, agentId: s.agent, due: s.due(now), leadId: s.lead, propertyId: s.p, viewingId: s.v,
    doneAt: s.done?.(now), createdAt: s.due(now) - 2 * DAY,
  }));

  const leads: Lead[] = LEAD_SPECS.map((s) => {
    const receivedAt = s.biz !== undefined ? shiftBusinessMinutes(now, -s.biz) : at(now, s.day!, s.hm!);
    const firstResponseAt = s.resp !== undefined ? shiftBusinessMinutes(receivedAt, s.resp) : undefined;
    const closedAt = s.deal?.closed !== undefined ? at(now, s.deal.closed, "16:00") : s.lost ? at(now, s.lost.closed, "12:00") : undefined;
    const lead: Lead = {
      id: s.id, name: s.name, phone: s.phone, email: s.email, clientType: s.type, source: s.source, agentId: s.agent, receivedAt, stage: s.stage,
      firstResponseAt, responseRecorded: firstResponseAt ? (s.manual ? "manual" : "system") : undefined,
      req: s.req, matches: s.matches ?? [],
      deal: {
        currency: s.req.currency, propertyId: s.deal?.p, value: s.deal?.value, actualCommission: s.deal?.actual, closedAt,
        expectedClose: s.deal?.close !== undefined ? at(now, s.deal.close, "12:00") : undefined, lostReason: s.lost?.reason,
      },
      activity: [], notes: [], updatedAt: firstResponseAt ?? receivedAt,
    };
    // Activity history consistent with the stage, viewings and tasks.
    const by = s.agent;
    const a: Activity[] = [act({ at: receivedAt, kind: "created", recorded: s.source === "phone" || s.source === "walk_in" ? "manual" : "system" })];
    if (by) a.push(act({ at: receivedAt + MIN, kind: "assigned", recorded: "system", agentId: by }));
    if (firstResponseAt) a.push(act({ at: firstResponseAt, by, kind: "contacted", recorded: lead.responseRecorded! }));
    const target = s.lost ? s.lost.from : s.stage;
    const path = STAGES.slice(2, STAGES.indexOf(target === "won" ? "reserved" : target) + 1);
    const end = closedAt ?? now - 3 * HOUR;
    path.forEach((st, i) => {
      const t0 = (firstResponseAt ?? receivedAt) + ((end - (firstResponseAt ?? receivedAt)) * (i + 1)) / (path.length + 1);
      a.push(act({ at: t0, by, kind: "stage", recorded: "system", stage: st }));
      if (st === "matched") lead.matches.forEach((pid) => a.push(act({ at: t0 - 10 * MIN, by, kind: "attached", recorded: "system", propertyId: pid })));
    });
    if (s.stage === "won" || s.stage === "lost") a.push(act({ at: closedAt!, by, kind: "stage", recorded: "system", stage: s.stage }));
    viewings.filter((v) => v.leadId === s.id).forEach((v) => {
      a.push(act({ at: v.createdAt, by: v.agentId, kind: "viewing", recorded: "system", viewingId: v.id, propertyId: v.propertyId }));
      if (v.status === "completed") a.push(act({ at: v.start + v.duration * MIN, by: v.agentId, kind: "viewing_done", recorded: "system", viewingId: v.id, propertyId: v.propertyId }));
    });
    tasks.filter((t) => t.leadId === s.id && t.doneAt).forEach((t) => a.push(act({ at: t.doneAt!, by: t.agentId, kind: "task_done", recorded: "system", taskId: t.id, text: t.title })));
    (s.notes ?? []).forEach((text, i) => {
      const at0 = Math.min(now - (i + 2) * HOUR, end - HOUR);
      lead.notes.push({ id: `${s.id}-n${i}`, at: at0, by: by ?? "aram", text });
      a.push(act({ at: at0, by: by ?? "aram", kind: "note", recorded: "manual", text }));
    });
    lead.activity = a.filter((x) => x.at <= now).sort((x, y) => y.at - x.at);
    lead.updatedAt = Math.max(lead.updatedAt, ...lead.activity.map((x) => x.at));
    return lead;
  });

  const wk = startOfWeek(now);
  const spend: SpendEntry[] = [];
  CAMPAIGNS.forEach((c) => WEEKLY[c.id as keyof typeof WEEKLY].forEach((amount, k) => {
    const weekStart = addDays(wk, -7 * k);
    spend.push({ id: `S-${c.id}-${k}`, campaignId: c.id, weekStart, amount, enteredBy: "lilit", enteredAt: Math.min(now, weekStart + 10.25 * HOUR) });
  }));

  return {
    version: STORAGE_VERSION,
    seededAt: now,
    pack: pack?.id,
    meId: "aram",
    company: pack ? { ...pack.company, logo: pack.logo, notice: pack.notice } : { name: "Ararat Realty", legalName: "«Արարատ Ռիելթի» ՍՊԸ", phone: "+374 00 100 100", email: "info@example.com", website: "ararat-realty.example", address: L("Երևան, Սարյան փողոց 18", "Ереван, улица Сарьяна, 18", "Saryan St. 18, Yerevan") },
    settings: { usdRate: 390, saleCommissionPct: 2, rentCommissionPct: 50, leadsView: "table", propertiesView: "grid", compact: false, reduceMotion: false },
    agents: AGENTS,
    leads,
    properties,
    viewings,
    tasks,
    campaigns: CAMPAIGNS,
    spend,
  };
}
