export type LeadStatus = "new" | "assigned" | "contacted" | "not_reached" | "follow_up" | "visit_scheduled" | "completed" | "lost";
export const STATUSES: LeadStatus[] = ["new", "assigned", "contacted", "not_reached", "follow_up", "visit_scheduled", "completed", "lost"];

export type SourceId = "meta" | "website" | "instagram" | "phone" | "referral" | "walk_in";
export const SOURCES: SourceId[] = ["meta", "website", "instagram", "phone", "referral", "walk_in"];

/** How a fact got into the system: captured automatically with a system timestamp, or typed in by a person. */
export type Recorded = "system" | "manual";

export type ProjectId = "central" | "green";
export type EmployeeId = "aram" | "lilit" | "ani" | "narek" | "davit" | "mariam";
export type Role = "owner" | "manager" | "agent";

export interface Employee {
  id: EmployeeId;
  name: string;
  role: Role;
  projects: ProjectId[];
  telegram: boolean;
}

export interface Project {
  id: ProjectId;
  name: string;
  location: string;
  description: string;
}

export type NextActionKind = "first_contact" | "call_back" | "try_again" | "follow_up" | "send_info" | "site_visit" | "after_visit";

export interface ActivityEvent {
  at: number;
  kind: "received" | "assigned" | "alert" | "reminder" | "escalated" | "contacted" | "attempt" | "status" | "note" | "visit" | "follow_up_done" | "lost";
  text: string;
  by?: EmployeeId;
  recorded: Recorded;
}

export interface ContactAttempt {
  at: number;
  by: EmployeeId;
  channel: "call" | "telegram" | "whatsapp" | "instagram" | "visit";
  outcome: "reached" | "no_answer" | "busy" | "message_sent";
  recorded: Recorded;
}

export interface FollowUp {
  id: string;
  leadId: string;
  due: number;
  by: EmployeeId;
  note: string;
  doneAt?: number;
}

export interface Note {
  at: number;
  by: EmployeeId;
  text: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  project: ProjectId;
  source: SourceId;
  /** How the inquiry entered the system. Response time is self-reported when this is "manual". */
  capture: Recorded;
  assignee?: EmployeeId;
  receivedAt: number;
  firstResponseAt?: number;
  /** Business minutes from receipt to first contact. */
  responseMin?: number;
  escalatedAt?: number;
  status: LeadStatus;
  next?: { kind: NextActionKind; due: number };
  interest: string;
  budget?: string;
  visitAt?: number;
  visitBookedAt?: number;
  lostReason?: string;
  notes: Note[];
  attempts: ContactAttempt[];
  followUps: FollowUp[];
  activity: ActivityEvent[];
}

export interface Campaign {
  id: string;
  name: string;
  source: SourceId;
  project: ProjectId | null;
}

export interface SpendEntry {
  id: string;
  campaign: string;
  weekStart: number;
  /** Days covered (7, or fewer for the current week to date). */
  days: number;
  amount: number;
  enteredBy: EmployeeId;
  enteredAt: number;
}
