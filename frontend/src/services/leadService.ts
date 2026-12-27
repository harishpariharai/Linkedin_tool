import type { Lead, LeadPatch } from "@/common/types/lead";
import { API_ADAPTERS, API_CONFIG, SHEET_LEADS_ROUTE } from "@/config/api.config";
import { readChanges, writeChanges } from "./browserLeadStore";
import { callApi, requestJson } from "./httpClient";

const api = API_CONFIG.leads;

/** Each call uses the backend when its path is set, else the sheet and this browser. */
export const leadService = {
  async list(): Promise<Lead[]> {
    const leads = api.list
      ? API_ADAPTERS.leads(await callApi(api.list))
      : ((await requestJson(SHEET_LEADS_ROUTE)) as Lead[]);
    const saved = readChanges();
    const all = api.create ? leads : [...saved.created, ...leads];
    return all
      .filter((lead) => api.remove || !saved.removed.includes(lead.id))
      .map((lead) => (api.update ? lead : { ...lead, ...saved.edits[lead.id] }));
  },

  async create(lead: Lead): Promise<void> {
    if (api.create) await callApi(api.create, { method: "POST", body: lead });
    else writeChanges((saved) => ({ ...saved, created: [lead, ...saved.created] }));
  },

  async update(id: string, patch: LeadPatch): Promise<void> {
    if (api.update) await callApi(api.update, { method: "PATCH", params: { id }, body: patch });
    else writeChanges((saved) => ({ ...saved, edits: { ...saved.edits, [id]: { ...saved.edits[id], ...patch } } }));
  },

  async remove(id: string): Promise<void> {
    if (api.remove) await callApi(api.remove, { method: "DELETE", params: { id } });
    else writeChanges((saved) => ({ ...saved, removed: [...new Set([...saved.removed, id])] }));
  },
};
