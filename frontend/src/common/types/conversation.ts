import type { Channel } from "./lead";
import type { Stage } from "@/common/constants/stages";

export interface ConversationMessage {
  id: string;
  kind: "in" | "out" | "system";
  channel: Channel | null;
  /** Shown above the text, e.g. "Inbox 03 · 28 Nov, 11:20" */
  meta: string;
  text: string;
  status?: string;
}

export interface Conversation {
  id: string;
  /** Lead this thread belongs to, null for sample or unmatched threads */
  leadId: string | null;
  sample?: boolean;
  name: string;
  company: string;
  contact: string;
  owner: string | null;
  stage: Stage;
  when: string;
  needsReply: boolean;
  hot: boolean;
  intent: string;
  summary: string;
  next: string;
  suggestions: { suggested: string; shorter?: string; formal?: string; hinglish?: string };
  channels: Channel[];
  /** Hours left in WhatsApp's 24-hour reply window, 0 when closed */
  whatsappHoursLeft: number;
  doNotContact?: boolean;
  messages: ConversationMessage[];
}
