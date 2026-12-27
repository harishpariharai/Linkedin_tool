import type { Conversation } from "@/common/types/conversation";
import { API_ADAPTERS, API_CONFIG } from "@/config/api.config";
import { SAMPLE_CONVERSATIONS } from "@/mocks/conversations";
import { callApi } from "./httpClient";

export const conversationService = {
  /** Loads every connected inbox API; sample chats when none is connected. */
  async list(): Promise<Conversation[]> {
    const paths = [API_CONFIG.inbox.list, API_CONFIG.whatsapp.messages, API_CONFIG.email.messages].filter((path) => path !== null);
    if (!paths.length) return SAMPLE_CONVERSATIONS;
    const bodies = await Promise.all(paths.map((path) => callApi(path)));
    return bodies.flatMap((body) => API_ADAPTERS.conversations(body));
  },
};
