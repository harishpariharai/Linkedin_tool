/**
 * THE ONE FILE FOR APIs.
 *
 * When the backend developer gives you an API, set `baseUrl` once and replace
 * the matching `null` with its path, e.g. list: "/leads", update: "/leads/:id".
 * `null` means "not ready yet": the app uses the Google Sheet or sample data.
 *
 * Never put API keys here. This file is shipped to the browser.
 * Keys go in .env.local (see .env.example).
 */
import type { Conversation } from "@/common/types/conversation";
import type { Lead } from "@/common/types/lead";

type ApiPath = string | null;

export const API_CONFIG = {
  baseUrl: "", // e.g. "https://api.example.com/v1"

  leads: {
    list: null as ApiPath, //   GET    -> Lead[]
    create: null as ApiPath, // POST   body: Lead
    update: null as ApiPath, // PATCH  body: changed fields, path needs :id
    remove: null as ApiPath, // DELETE path needs :id
  },
  inbox: {
    list: null as ApiPath, // GET  -> Conversation[] (all channels together)
    send: null as ApiPath, // POST body: { leadId, channel, from, subject, text }
  },
  // Use these two instead of inbox.list if each channel has its own API
  whatsapp: { messages: null as ApiPath }, // GET -> Conversation[]
  email: { messages: null as ApiPath }, //    GET -> Conversation[]

  // Each of these is loaded with GET and saved whole with PUT
  settings: {
    templates: null as ApiPath, //     MessageTemplate[]
    rules: null as ApiPath, //         Record<rule id, boolean>
    notifications: null as ApiPath, // Record<event, boolean[]> in the order bell, push, WhatsApp, digest
  },
  connections: { list: null as ApiPath }, // GET -> Connections (see common/types/connections.ts)
  ai: { generateTemplate: "/api/ai/templates" as ApiPath }, // POST body: { request, channel, purpose, tone } -> AiOption[]
};

/** If the backend's JSON has a different shape, convert it here. */
export const API_ADAPTERS = {
  leads: (body: unknown) => body as Lead[],
  conversations: (body: unknown) => body as Conversation[],
};

/** Built-in route that reads the Google Sheet on the server. */
export const SHEET_LEADS_ROUTE = "/api/sheet/leads";
