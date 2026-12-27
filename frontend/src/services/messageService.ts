import type { Channel } from "@/common/types/lead";
import { API_CONFIG } from "@/config/api.config";
import { callApi } from "./httpClient";

export interface OutgoingMessage {
  leadId: string;
  channel: Channel;
  from: string;
  subject: string;
  text: string;
}

export const messageService = {
  /** False until inbox.send is set: messages are then only recorded, not delivered. */
  canSend: () => API_CONFIG.inbox.send !== null,
  async send(message: OutgoingMessage): Promise<void> {
    if (API_CONFIG.inbox.send) await callApi(API_CONFIG.inbox.send, { method: "POST", body: message });
  },
};
