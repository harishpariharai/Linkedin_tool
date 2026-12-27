import type { Stage } from "@/common/constants/stages";
import type { Activity, Channel, Lead, LeadPatch } from "@/common/types/lead";

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

export const plural = (count: number, word: string) => `${count.toLocaleString("en-IN")} ${word}${count === 1 ? "" : "s"}`;

export function newActivity(event: Omit<Activity, "id" | "at">): Activity {
  const at = new Date();
  return { id: `${at.getTime()}-${Math.random().toString(36).slice(2, 8)}`, at: at.toISOString(), ...event };
}

export const systemActivity = (title: string, text = "", stage?: Stage): Activity =>
  newActivity({ channel: "system", direction: null, title, text, stage });

export function stagePatch(lead: Lead, stage: Stage): LeadPatch {
  if (stage === lead.stage) return {};
  return { stage, activity: [...lead.activity, systemActivity("Stage changed", `${lead.stage} → ${stage}`, stage)] };
}

/** The first message also moves a New lead to Contacted. */
export function sentMessagePatch(lead: Lead, channel: Channel, text: string, title: string): LeadPatch {
  const activity = [...lead.activity, newActivity({ channel, direction: "out", title, text })];
  if (lead.stage !== "New") return { activity };
  return { stage: "Contacted", activity: [...activity, systemActivity("Stage changed", "New → Contacted", "Contacted")] };
}

export const messagesOf = (lead: Lead) => lead.activity.filter((event) => event.direction !== null);

/** When the lead first reached a stage, or "" if that was never recorded. */
export const reachedAt = (lead: Lead, stage: Stage) => lead.activity.find((event) => event.stage === stage)?.at ?? "";

export const firstSentAt = (lead: Lead) =>
  lead.activity.find((event) => event.direction === "out")?.at ?? reachedAt(lead, "Contacted");

export const firstReplyAt = (lead: Lead) =>
  lead.activity.find((event) => event.direction === "in")?.at ?? reachedAt(lead, "Replied");

export const hasDraft = ({ drafts }: Lead) => Boolean(drafts.firstDm || drafts.emailBody || drafts.linkedinDm);

export function blankLead(fields: Partial<Lead> & Pick<Lead, "id" | "name">): Lead {
  return {
    company: "", country: "", emails: [], phones: [], email: "", whatsapp: "", linkedinUrl: "", companyLinkedinUrl: "",
    postUrl: "", postText: "", addedOn: new Date().toISOString(), search: "", source: "organic", stage: "New", owner: null,
    tier: "", priority: "", leadType: "", lookingFor: "", intentPoints: null, why: "",
    drafts: { firstDm: "", emailSubject: "", emailBody: "", linkedinNote: "", linkedinDm: "" },
    companySize: "", tags: "", service: "", dealValue: "", closeDate: "", notes: "", reminder: null, activity: [],
    ...fields,
  };
}
