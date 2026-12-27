import type { ChipTone } from "@/common/components";
import type { Lead } from "@/common/types/lead";
import { dayKey, formatDateTime, formatDay } from "@/common/utils/date";
import { plural } from "@/common/utils/lead";
import { buildQueue } from "@/common/utils/queue";

export interface Alert {
  /** Changes when there is something new to tell, so it shows as unread again */
  id: string;
  urgent: boolean;
  tag: string;
  tone: ChipTone;
  title: string;
  text: string;
  href: string;
}

/** Works out what needs attention from the leads themselves. */
export function buildAlerts(leads: Lead[], now: Date): Alert[] {
  const today = dayKey(now);
  const queue = buildQueue(leads, now);
  const due = queue.filter((entry) => entry.due !== null && entry.due >= 0);
  const followUps = due.filter((entry) => entry.column !== "replied" && entry.column !== "star");
  const unassigned = leads.filter((lead) => !lead.owner).length;
  const latest = leads.reduce((max, lead) => (lead.addedOn > max ? lead.addedOn : max), "");
  const alerts: Alert[] = [];

  for (const { lead, last } of due.filter((entry) => entry.column === "replied")) {
    alerts.push({ id: `reply-${lead.id}-${lead.activity.length}`, urgent: true, tag: "Reply", tone: "danger", title: `${lead.name} is waiting for a reply`, text: last, href: `/leads/${lead.id}` });
  }
  for (const lead of leads) {
    if (lead.reminder && dayKey(lead.reminder.at) <= today) {
      alerts.push({ id: `reminder-${lead.id}-${lead.reminder.at}`, urgent: true, tag: "Reminder", tone: "warning", title: `${lead.name}: ${lead.reminder.note}`, text: formatDateTime(lead.reminder.at), href: `/leads/${lead.id}` });
    }
  }
  if (followUps.length) {
    alerts.push({ id: `followups-${today}-${followUps.length}`, urgent: false, tag: "Queue", tone: "brand", title: `${plural(followUps.length, "follow-up")} due`, text: "Due today or earlier", href: "/queue" });
  }
  if (unassigned) {
    alerts.push({ id: `unassigned-${unassigned}`, urgent: false, tag: "Leads", tone: "neutral", title: `${plural(unassigned, "lead")} not assigned`, text: "Nobody owns these yet", href: "/leads/unassigned" });
  }
  if (latest) {
    const count = leads.filter((lead) => lead.addedOn && dayKey(lead.addedOn) === dayKey(latest)).length;
    alerts.push({ id: `latest-${dayKey(latest)}-${count}`, urgent: false, tag: "Leads", tone: "neutral", title: `${plural(count, "lead")} added on ${formatDay(latest)}`, text: "The latest day with new leads", href: "/leads" });
  }
  return alerts;
}
