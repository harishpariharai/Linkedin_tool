import type { Stage } from "@/common/constants/stages";
import type { Lead } from "@/common/types/lead";
import { addDays, daysBetween } from "@/common/utils/date";
import { firstReplyAt, firstSentAt, reachedAt } from "@/common/utils/lead";
import { buildQueue } from "@/common/utils/queue";

/** Whole days, both ends included. */
export interface DateRange {
  from: Date;
  to: Date;
}

export const RANGE_LABELS = { today: "Today", yesterday: "Yesterday", d7: "Last 7 days", month: "This month" } as const;
export type RangeKey = keyof typeof RANGE_LABELS;

export function presetRange(key: RangeKey, now: Date): DateRange {
  switch (key) {
    case "today": return { from: now, to: now };
    case "yesterday": return { from: addDays(now, -1), to: addDays(now, -1) };
    case "d7": return { from: addDays(now, -6), to: now };
    case "month": return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
  }
}

/** The same number of days just before the range. */
export function previousRange({ from, to }: DateRange): DateRange {
  return { from: addDays(from, -(daysBetween(from, to) + 1)), to: addDays(from, -1) };
}

export const inRange = (at: string, { from, to }: DateRange) =>
  at !== "" && daysBetween(from, at) >= 0 && daysBetween(at, to) >= 0;

export function summarize(leads: Lead[], range: DateRange) {
  const count = (at: (lead: Lead) => string) => leads.filter((lead) => inRange(at(lead), range)).length;
  return {
    added: count((lead) => lead.addedOn),
    contacted: count(firstSentAt),
    replied: count(firstReplyAt),
    won: count((lead) => reachedAt(lead, "Client")),
  };
}

export function queueSummary(leads: Lead[], now: Date) {
  const queue = buildQueue(leads, now);
  const isDue = (due: number | null) => due !== null && due >= 0;
  const followUps = queue.filter((entry) => entry.column !== "replied" && isDue(entry.due));
  return {
    repliesWaiting: queue.filter((entry) => entry.column === "replied" && isDue(entry.due)).length,
    followUpsDue: followUps.length,
    overdue: queue.filter((entry) => (entry.due ?? 0) > 0).length,
    prospects: queue.filter((entry) => entry.column === "star").length,
  };
}

const FUNNEL: Stage[] = ["New", "Contacted", "Replied", "In conversation", "Prospect ★", "Client"];

/** Furthest pipeline step a lead ever reached, so Lost and Cold leads still count. */
function furthestStep(lead: Lead): number {
  const steps = [lead.stage, ...lead.activity.map((event) => event.stage)].map((stage) => (stage ? FUNNEL.indexOf(stage) : 0));
  return Math.max(0, firstSentAt(lead) ? 1 : 0, firstReplyAt(lead) ? 2 : 0, ...steps);
}

export function funnel(leads: Lead[]) {
  const reached = leads.map(furthestStep);
  const counts = FUNNEL.map((_, step) => reached.filter((value) => value >= step).length);
  return FUNNEL.map((stage, step) => ({
    label: step === 0 ? "New leads" : stage,
    count: counts[step],
    rate: step > 0 && counts[step - 1] ? Math.round((counts[step] / counts[step - 1]) * 100) : null,
    share: counts[0] ? (counts[step] / counts[0]) * 100 : 0,
  }));
}

export const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "—");
