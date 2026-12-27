import type { Conversation } from "@/common/types/conversation";
import type { Channel, Lead } from "@/common/types/lead";
import { formatDateTime, relativeDay } from "@/common/utils/date";
import { buildDraft } from "@/common/utils/drafts";
import { messagesOf } from "@/common/utils/lead";
import { queueEntry } from "@/common/utils/queue";

const WINDOW_HOURS = 24;

/** Turns a lead's recorded messages into an inbox thread. Null when there are none. */
export function leadConversation(lead: Lead, now: Date): Conversation | null {
  const messages = messagesOf(lead);
  const last = messages.at(-1);
  if (!last) return null;
  const channels = (["whatsapp", "email", "linkedin"] as Channel[]).filter(
    (channel) => messages.some((m) => m.channel === channel) || (channel === "whatsapp" ? lead.whatsapp : channel === "email" && lead.email),
  );
  const lastWhatsappIn = messages.findLast((m) => m.channel === "whatsapp" && m.direction === "in");
  const hoursSince = lastWhatsappIn ? (now.getTime() - new Date(lastWhatsappIn.at).getTime()) / 3_600_000 : Infinity;

  return {
    id: lead.id,
    leadId: lead.id,
    name: lead.name,
    company: lead.company,
    contact: [lead.email, lead.whatsapp].filter(Boolean).join(" · "),
    owner: lead.owner,
    stage: lead.stage,
    when: relativeDay(last.at, now),
    needsReply: last.direction === "in",
    hot: /hot/i.test(lead.tier),
    intent: lead.tier ? `Tier: ${lead.tier}` : lead.stage,
    summary: lead.why || "No summary yet.",
    next: queueEntry(lead, now)?.next ?? lead.stage,
    suggestions: { suggested: buildDraft(lead, last.channel as Channel, "short", 0).text },
    channels,
    whatsappHoursLeft: Math.max(0, Math.floor(WINDOW_HOURS - hoursSince)),
    messages: lead.activity.map((event) => ({
      id: event.id,
      kind: event.direction ?? "system",
      channel: event.channel === "system" ? null : event.channel,
      meta: formatDateTime(event.at),
      text: event.direction ? event.text : `${formatDateTime(event.at)} · ${event.title} ${event.text}`,
    })),
  };
}
