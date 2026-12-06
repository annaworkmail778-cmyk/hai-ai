/*
 * Agency demo pack: an optional file at /pack/pack.json that turns the demo into a personalised one for a single
 * agency (its name, logo and real public listings), while clients, deals and numbers stay fictional.
 *
 * The file is built by scripts/make-pack.mjs and is never committed (apps/revenue-desk/public/pack/ is gitignored),
 * so one deployment can carry one agency's pack while the repository stays generic. Without the file the app shows
 * the regular fictional "Ararat Realty" demo.
 */
import type { Company, Lead, Property, Task, Text, Viewing } from "../types";

/** A pack property: a full Property minus timestamps; `created` is a day offset from "now" (negative = past). */
export type PackProperty = Omit<Property, "createdAt" | "updatedAt"> & { created: number };

export interface Pack {
  id: string;
  company: Company;
  /** Agency logo shown in the sidebar (path under /pack/). */
  logo?: string;
  /** Shown instead of the generic demo note: what is real (listings) and what is invented (clients, deals). */
  notice?: Text;
  properties: PackProperty[];
  /** Seed property id → pack property id, or null to drop it (and the viewings and tasks that use it). */
  propertyMap: Record<string, string | null>;
  /** Changes to seeded clients so their requirements fit the pack's listings. `req` replaces the whole requirement. */
  leads?: Record<string, Partial<Pick<Lead, "clientType" | "req">> & { deal?: { value?: number; actual?: number }; notes?: Text[] }>;
  viewings?: Record<string, Partial<Pick<Viewing, "notes" | "nextAction">>>;
  tasks?: Record<string, Partial<Pick<Task, "title">>>;
}

let active: Pack | null = null;
let loaded = false;

export const getPack = () => active;

function valid(x: unknown): x is Pack {
  const p = x as Partial<Pack> | null;
  return !!p && typeof p.id === "string" && !!p.company && Array.isArray(p.properties) && !!p.propertyMap && typeof p.propertyMap === "object";
}

/** Loads /pack/pack.json once. A missing or broken file means "no pack" (regular demo). */
export async function loadPack(): Promise<Pack | null> {
  if (loaded) return active;
  loaded = true;
  try {
    const res = await fetch("/pack/pack.json", { cache: "no-store" });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    active = valid(json) ? json : null;
  } catch {
    active = null;
  }
  return active;
}
