import type { Lead, LeadPatch } from "@/common/types/lead";

/** Keeps changes in this browser until the matching backend API exists. */
interface SavedChanges {
  edits: Record<string, LeadPatch>;
  created: Lead[];
  removed: string[];
}

const KEY = "easemyleads.leads.v1";

export function readChanges(): SavedChanges {
  const empty: SavedChanges = { edits: {}, created: [], removed: [] };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return empty;
  }
}

export function writeChanges(change: (saved: SavedChanges) => SavedChanges) {
  localStorage.setItem(KEY, JSON.stringify(change(readChanges())));
}
