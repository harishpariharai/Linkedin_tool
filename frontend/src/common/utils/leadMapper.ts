import { STAGES, type Stage } from "@/common/constants/stages";
import type { ContactValue, Lead, LeadSource } from "@/common/types/lead";
import { parseCsv } from "./csv";

const REQUIRED_COLUMNS = ["Added On", "Name", "Lead Key"];

/** "a@x.com (verified), b@x.com" -> two values. Commas inside (...) are kept. */
export function parseContacts(cell: string): ContactValue[] {
  return cell
    .split(/,(?![^(]*\))/)
    .map((part) => {
      const match = part.trim().match(/^(.*?)\s*(?:\((.*)\))?$/);
      return { value: match?.[1].trim() ?? "", note: match?.[2]?.trim() ?? "" };
    })
    .filter((contact) => contact.value);
}

/** Landline and VoIP numbers can't be assumed to have WhatsApp. */
function pickWhatsapp(phones: ContactValue[]): string {
  const usable = phones.filter((phone) => !/landline|voip/i.test(phone.note));
  return (usable.find((phone) => /mobile/i.test(phone.note)) ?? usable[0])?.value ?? "";
}

function pickEmail(emails: ContactValue[], emailTo: string): string {
  return emailTo.trim() || (emails.find((e) => /verified/i.test(e.note)) ?? emails[0])?.value || "";
}

/** "2026-11-03 9:53" -> "2026-11-03T09:53:00" */
export function parseSheetDate(cell: string): string {
  const match = cell.trim().match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (!match) return "";
  return `${match[1]}T${(match[2] ?? "0").padStart(2, "0")}:${match[3] ?? "00"}:00`;
}

function parseStage(cell: string): Stage {
  const wanted = cell.trim().toLowerCase();
  return STAGES.find((stage) => stage.replace(" ★", "").toLowerCase() === wanted) ?? "New";
}

/** Short stable id from the post or job link, so edits stay with the lead after a sync. */
export function leadId(key: string): string {
  const digits = key.match(/(\d{8,})(?!.*\d{8,})/);
  if (digits) return digits[1];
  let hash = 7;
  for (const char of key) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return `k${hash.toString(36)}`;
}

export function mapSheetToLeads(csv: string, source: LeadSource = "auto"): Lead[] {
  const [header = [], ...rows] = parseCsv(csv);
  const columns = header.map((name) => name.trim());
  const missing = REQUIRED_COLUMNS.filter((name) => !columns.includes(name));
  if (missing.length) throw new Error(`The Leads sheet is missing: ${missing.join(", ")}`);

  const leads = new Map<string, Lead>();
  for (const row of rows) {
    const get = (name: string) => (row[columns.indexOf(name)] ?? "").trim();
    const key = get("Lead Key") || get("LinkedIn Post Link");
    if (!key) continue;
    const id = leadId(key);
    const emails = parseContacts(get("Email(s)"));
    const phones = parseContacts(get("Phone Number(s)"));
    const points = get("Intent Points");

    leads.set(id, {
      id,
      name: get("Name") || "Unknown",
      company: get("Company Name"),
      country: get("Country"),
      emails,
      phones,
      email: pickEmail(emails, get("Email To")),
      whatsapp: pickWhatsapp(phones),
      linkedinUrl: get("Linkedin Profile") || get("Poster Profile"),
      companyLinkedinUrl: get("Company LinkedIn"),
      postUrl: get("LinkedIn Post Link"),
      postText: get("Content"),
      addedOn: parseSheetDate(get("Added On")),
      search: get("Search"),
      source,
      stage: parseStage(get("Status")),
      owner: null,
      tier: get("Tier"),
      priority: get("Priority"),
      leadType: get("Lead Type"),
      lookingFor: get("Looking For"),
      intentPoints: points && !Number.isNaN(Number(points)) ? Number(points) : null,
      why: get("Why"),
      drafts: {
        firstDm: get("First DM"),
        emailSubject: get("Email Subject"),
        emailBody: get("Email Draft"),
        linkedinNote: get("LinkedIn Note"),
        linkedinDm: get("LinkedIn DM"),
      },
      companySize: "",
      tags: "",
      service: "",
      dealValue: "",
      closeDate: "",
      notes: "",
      reminder: null,
      activity: [],
    });
  }
  return [...leads.values()].sort((a, b) => b.addedOn.localeCompare(a.addedOn));
}
