import type { Stage } from "@/common/constants/stages";

export type LeadSource = "auto" | "organic";
export type Channel = "whatsapp" | "email" | "linkedin";

export interface ContactValue {
  value: string;
  /** Note from the sheet, e.g. "mobile, verified" */
  note: string;
}

export interface LeadDrafts {
  firstDm: string;
  emailSubject: string;
  emailBody: string;
  linkedinNote: string;
  linkedinDm: string;
}

/** Something that happened to a lead: a message or a system event. */
export interface Activity {
  id: string;
  at: string;
  channel: Channel | "system";
  direction: "in" | "out" | null;
  title: string;
  text: string;
  /** Set when this event moved the lead to a stage */
  stage?: Stage;
}

export interface Reminder {
  /** Local date and time, e.g. 2026-12-28T10:00 */
  at: string;
  note: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  country: string;
  emails: ContactValue[];
  phones: ContactValue[];
  /** Best address / number to use, "" when there is none */
  email: string;
  whatsapp: string;
  linkedinUrl: string;
  companyLinkedinUrl: string;
  postUrl: string;
  postText: string;
  /** Local wall time from the sheet, e.g. 2026-11-02T14:10:00 */
  addedOn: string;
  search: string;
  source: LeadSource;
  stage: Stage;
  owner: string | null;
  tier: string;
  priority: string;
  leadType: string;
  lookingFor: string;
  intentPoints: number | null;
  why: string;
  drafts: LeadDrafts;
  companySize: string;
  tags: string;
  service: string;
  dealValue: string;
  closeDate: string;
  notes: string;
  reminder: Reminder | null;
  activity: Activity[];
}

export type LeadPatch = Partial<Omit<Lead, "id">>;
