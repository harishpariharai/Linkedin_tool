import type { Channel, Lead } from "@/common/types/lead";
import { firstName, messagesOf } from "./lead";

export const TONES = { short: "Short & friendly", value: "Value-first", direct: "Direct ask" } as const;
export type Tone = keyof typeof TONES;

const LINES: Record<"first" | "followUp" | "replied", Record<Tone, string>> = {
  first: {
    short: "came across your post and thought we could help {company} with paid ads. Worth a quick chat this week?",
    value: "I have one idea for {company}'s ads based on your post: [your idea]. Shall I send the details?",
    direct: "we run performance ads. Can I share a case study and a short plan for {company}?",
  },
  followUp: {
    short: "just bumping my last message in case it got buried. Would a 15-min call this week work?",
    value: "sharing a quick win from a similar brand: [result]. Happy to show how it could work for {company}.",
    direct: "should I send a short plan for {company}, or is now not the right time?",
  },
  replied: {
    short: "thanks for getting back! Happy to answer that on a quick call. Does tomorrow work?",
    value: "good question. It depends on your monthly spend, but I can share a clear breakdown for {company} today.",
    direct: "our fee starts at [YOUR PRICE] per month. Shall I send a proposal?",
  },
};
const OPENERS = ["Hi", "Hello", "Hey"];

/** Fills {placeholders}. Unknown ones stay visible so nobody sends them by mistake. */
export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] || match);
}

export const templateValues = (lead: Lead) => ({
  first_name: firstName(lead.name),
  company: lead.company,
  your_name: lead.owner ? firstName(lead.owner) : "",
});

/** The AI draft from the sheet, if it is a first message and there is one. */
function sheetDraft({ drafts }: Lead, channel: Channel): string {
  if (channel === "email") return drafts.emailBody;
  return channel === "whatsapp" ? drafts.firstDm : drafts.linkedinDm || drafts.firstDm;
}

export function buildDraft(lead: Lead, channel: Channel, tone: Tone, variant: number): { text: string; fromSheet: boolean } {
  const messages = messagesOf(lead);
  const situation = messages.at(-1)?.direction === "in" || lead.stage === "Replied" ? "replied" : messages.length ? "followUp" : "first";
  const saved = situation === "first" && tone === "short" && variant === 0 ? sheetDraft(lead, channel) : "";
  if (saved) return { text: saved, fromSheet: true };

  const line = LINES[situation][tone].replaceAll("{company}", lead.company || "your brand");
  const hello = `${OPENERS[variant % OPENERS.length]} ${firstName(lead.name)}`;
  const text = channel === "email"
    ? `${hello},\n\n${line[0].toUpperCase()}${line.slice(1)}\n\n— ${templateValues(lead).your_name || "[Your name]"}`
    : `${hello}, ${line}`;
  return { text, fromSheet: false };
}
