/* Data model of the Revenue Desk agency workspace (frontend prototype; stored in localStorage). */

export type Lang = "hy" | "ru" | "en";
export const LANGS: Lang[] = ["hy", "ru", "en"];
/** Seeded demo content is written in all three languages; anything a user types is a plain string. */
export type Text = string | Record<Lang, string>;

export type Currency = "AMD" | "USD";
export const CURRENCIES: Currency[] = ["AMD", "USD"];
export type Recorded = "system" | "manual";

export type Role = "owner" | "manager" | "agent";
export const ROLES: Role[] = ["owner", "manager", "agent"];
export interface Agent {
  id: string;
  name: Text;
  role: Role;
  phone: string;
  email: string;
  active: boolean;
  color: number; // index into AGENT_COLORS
  /** Bundled demo portrait (fictional person, AI-generated). */
  photo?: string;
}

export const STAGES = ["new", "contacted", "qualified", "matched", "viewing", "negotiation", "reserved", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];
export const OPEN_STAGES = STAGES.filter((s) => s !== "won" && s !== "lost") as Exclude<Stage, "won" | "lost">[];

export const CLIENT_TYPES = ["buyer", "renter", "seller", "landlord"] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

export const SOURCES = ["website", "meta", "instagram", "listam", "phone", "referral", "walk_in"] as const;
export type SourceId = (typeof SOURCES)[number];
/** Sources whose first contact is typed in by a person (no system timestamp for the inquiry). */
export const MANUAL_SOURCES: SourceId[] = ["phone", "walk_in"];

export const PROPERTY_TYPES = ["apartment", "house", "commercial", "land", "other"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export const DEAL_TYPES = ["sale", "rent"] as const;
export type DealType = (typeof DEAL_TYPES)[number];
export const LISTING_STATUSES = ["available", "reserved", "sold", "rented", "archived"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export const LISTING_SOURCES = ["owner", "referral", "website", "partner", "listam", "other"] as const;
export type ListingSource = (typeof LISTING_SOURCES)[number];

export const CITIES = ["yerevan", "abovyan", "tsaghkadzor", "dilijan"] as const;
export type City = (typeof CITIES)[number];
export const DISTRICTS = ["kentron", "arabkir", "ajapnyak", "davtashen", "avan", "nor_nork", "malatia", "shengavit", "erebuni", "kanaker", "nork_marash", "nubarashen"] as const;
export type District = (typeof DISTRICTS)[number];
/** A Yerevan district, or a town outside Yerevan. Used for client preferences and matching. */
export type LocationId = District | Exclude<City, "yerevan">;
export const LOCATIONS: LocationId[] = [...DISTRICTS, "abovyan", "tsaghkadzor", "dilijan"];

export const VIEWING_STATUSES = ["scheduled", "confirmed", "completed", "rescheduled", "cancelled", "no_show"] as const;
export type ViewingStatus = (typeof VIEWING_STATUSES)[number];
export const VIEWING_RESULTS = ["offer", "interested", "thinking", "not_interested"] as const;
export type ViewingResult = (typeof VIEWING_RESULTS)[number];

export const LOST_REASONS = ["budget", "bought_elsewhere", "no_response", "changed_plans", "other"] as const;
export type LostReason = (typeof LOST_REASONS)[number];

export interface Requirements {
  deal: DealType;
  types: PropertyType[];
  locations: LocationId[];
  currency: Currency;
  budgetMin?: number;
  budgetMax?: number;
  roomsMin?: number;
  roomsMax?: number;
  areaMin?: number;
  areaMax?: number;
  notes?: Text;
}

export interface Deal {
  propertyId?: string;
  value?: number; // sale price, or monthly rent
  currency: Currency;
  /** Expected agency commission in AMD. Undefined = calculated from value and the commission settings. */
  commission?: number;
  /** Confirmed commission in AMD; only set when the deal is closed won. */
  actualCommission?: number;
  expectedClose?: number;
  closedAt?: number;
  lostReason?: LostReason;
}

export type ActivityKind = "created" | "stage" | "assigned" | "contacted" | "note" | "viewing" | "viewing_done" | "task" | "task_done" | "attached" | "deal" | "edited";
export interface Activity {
  id: string;
  at: number;
  by?: string; // agent id; undefined = system
  kind: ActivityKind;
  recorded: Recorded;
  stage?: Stage;
  agentId?: string;
  propertyId?: string;
  viewingId?: string;
  taskId?: string;
  text?: Text;
}
export interface Note { id: string; at: number; by: string; text: Text }

export interface Lead {
  id: string;
  name: Text;
  phone: string;
  email?: string;
  clientType: ClientType;
  source: SourceId;
  agentId?: string;
  receivedAt: number;
  stage: Stage;
  firstResponseAt?: number;
  responseRecorded?: Recorded;
  req: Requirements;
  matches: string[]; // property ids attached to the client's shortlist
  deal: Deal;
  activity: Activity[];
  notes: Note[];
  archived?: boolean;
  updatedAt: number;
}

export type ArtKind = "facade" | "living" | "kitchen" | "bedroom" | "plan" | "view";
/** `src` is an uploaded photo (data URL) or a bundled demo photo path; `thumb` a smaller copy; `demo` marks bundled AI-generated demo photos. */
export interface PropertyImage { id: string; art?: ArtKind; src?: string; thumb?: string; demo?: boolean }

export interface Property {
  id: string;
  title: Text;
  type: PropertyType;
  deal: DealType;
  price: number;
  currency: Currency;
  city: City;
  district?: District;
  address: Text;
  area: number;
  rooms?: number;
  floor?: number;
  floors?: number;
  description: Text;
  status: ListingStatus;
  agentId: string;
  owner: { name: Text; phone: string; leadId?: string };
  createdAt: number;
  source: ListingSource;
  notes?: Text;
  images: PropertyImage[];
  palette: number; // colour scheme of the illustrated placeholders
  /** Listing found through the property finder (an outside listing, e.g. list.am); used to show it was already added. */
  externalRef?: string;
  updatedAt: number;
}

export interface Viewing {
  id: string;
  leadId: string;
  propertyId: string;
  agentId: string;
  start: number;
  duration: number; // minutes
  status: ViewingStatus;
  notes?: Text;
  result?: ViewingResult;
  resultNote?: Text;
  nextAction?: Text;
  createdAt: number;
}

export interface Task {
  id: string;
  title: Text;
  description?: Text;
  due: number;
  agentId: string;
  leadId?: string;
  propertyId?: string;
  viewingId?: string;
  doneAt?: number;
  createdAt: number;
}

export interface Campaign { id: string; name: Text; source: SourceId }
export interface SpendEntry { id: string; campaignId: string; weekStart: number; amount: number; enteredBy: string; enteredAt: number }

export interface Company {
  name: string; legalName: string; phone: string; email: string; website: string; address: Text;
  /** Agency demo pack only: the agency's logo and a note on what is real and what is invented. */
  logo?: string; notice?: Text;
}
export interface Settings {
  usdRate: number; // AMD per USD, used to total sale prices and commissions
  saleCommissionPct: number; // % of the sale price
  rentCommissionPct: number; // % of one month's rent
  leadsView: "table" | "board";
  propertiesView: "grid" | "table";
  compact: boolean;
  reduceMotion: boolean;
}

export interface DB {
  version: number;
  seededAt: number;
  /** Id of the agency demo pack this data was created from (src/lib/demo/pack.ts); undefined = regular demo. */
  pack?: string;
  meId: string;
  company: Company;
  settings: Settings;
  agents: Agent[];
  leads: Lead[];
  properties: Property[];
  viewings: Viewing[];
  tasks: Task[];
  campaigns: Campaign[];
  spend: SpendEntry[];
}
