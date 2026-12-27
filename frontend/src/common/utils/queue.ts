import type { Lead } from "@/common/types/lead";
import { FOLLOW_UP_WAIT_DAYS } from "@/config/app.config";
import { addDays, dayKey, daysBetween, relativeDay } from "./date";
import { firstReplyAt, firstSentAt, messagesOf } from "./lead";

export const QUEUE_COLUMNS = [
  { id: "star", title: "★ Star / Prospects", hint: "Good conversation, likely to convert. Manual follow-up only." },
  { id: "first", title: "First message sent", hint: "Contacted, waiting for a first reply." },
  { id: "replied", title: "Replied — your turn", hint: "Lead replied. Sequence stopped. Answer within 1 hour." },
  { id: "fu2", title: "Follow-up 2", hint: `No reply for ${FOLLOW_UP_WAIT_DAYS[0]} days after the first message.` },
  { id: "fu3", title: "Follow-up 3", hint: `No reply for ${FOLLOW_UP_WAIT_DAYS[1]} days after FU2.` },
  { id: "fu4", title: "Follow-up 4", hint: `No reply for ${FOLLOW_UP_WAIT_DAYS[2]} days after FU3. Free value, no ask.` },
  { id: "fu5", title: "Follow-up 5 (final)", hint: `Polite last message. No reply in ${FOLLOW_UP_WAIT_DAYS[4]} days → Nurture.` },
  { id: "cold", title: "Cold / Nurture", hint: "One value message a month. A reply brings them back." },
] as const;

export type QueueColumnId = (typeof QUEUE_COLUMNS)[number]["id"];

export interface QueueEntry {
  lead: Lead;
  column: QueueColumnId;
  /** Days overdue: 0 = due today, above 0 = overdue, below 0 = in the future, null = no date */
  due: number | null;
  last: string;
  next: string;
}

const NURTURE_DAYS = 30;

/** Works out where a messaged lead stands. Null when it is not in the queue (New, Client, Lost). */
export function queueEntry(lead: Lead, now: Date): QueueEntry | null {
  const messages = messagesOf(lead);
  const lastMessage = messages.at(-1);
  const last = lastMessage
    ? lastMessage.direction === "in"
      ? `“${lastMessage.text.slice(0, 60)}”`
      : `Sent ${relativeDay(lastMessage.at, now)}`
    : "No message recorded";

  if (lead.stage === "Prospect ★") {
    if (!lead.reminder) return { lead, column: "star", due: null, last, next: "Follow up manually" };
    const due = daysBetween(lead.reminder.at, now);
    return { lead, column: "star", due, last, next: `${lead.reminder.note} · ${relativeDay(lead.reminder.at, now)}` };
  }

  if (lead.stage === "Replied" || lead.stage === "In conversation") {
    const repliedAt = messages.findLast((m) => m.direction === "in")?.at ?? firstReplyAt(lead);
    const answered = lastMessage?.direction === "out" && lastMessage.at > repliedAt;
    if (answered) return { lead, column: "replied", due: null, last, next: "Answered, waiting for their reply" };
    const due = repliedAt ? daysBetween(repliedAt, now) : 0;
    return { lead, column: "replied", due, last, next: due > 0 ? "Reply overdue" : "Reply due now" };
  }

  const sent = messages.filter((m) => m.direction === "out");
  const lastTouch = sent.at(-1)?.at || firstSentAt(lead) || lead.addedOn;

  if (lead.stage === "Cold / Nurture") {
    const due = daysBetween(lastTouch, now) - NURTURE_DAYS;
    return { lead, column: "cold", due, last, next: `Nurture message ${relativeDay(addDays(new Date(lastTouch), NURTURE_DAYS), now)}` };
  }

  if (lead.stage !== "Contacted") return null;

  // WhatsApp and email on the same day count as one touch.
  const touches = Math.min(Math.max(1, new Set(sent.map((m) => dayKey(m.at))).size), FOLLOW_UP_WAIT_DAYS.length);
  const wait = FOLLOW_UP_WAIT_DAYS[touches - 1];
  const due = daysBetween(lastTouch, now) - wait;
  const when = relativeDay(addDays(new Date(lastTouch), wait), now);

  if (touches === FOLLOW_UP_WAIT_DAYS.length) {
    return due >= 0
      ? { lead, column: "cold", due, last, next: "Move to Nurture" }
      : { lead, column: "fu5", due, last, next: `Moves to Nurture ${when}` };
  }
  const step = due >= 0 ? touches + 1 : touches;
  return {
    lead,
    column: step === 1 ? "first" : (`fu${step}` as QueueColumnId),
    due,
    last,
    next: `Follow-up ${touches + 1} due ${when}`,
  };
}

export const buildQueue = (leads: Lead[], now: Date): QueueEntry[] =>
  leads.map((lead) => queueEntry(lead, now)).filter((entry) => entry !== null);
