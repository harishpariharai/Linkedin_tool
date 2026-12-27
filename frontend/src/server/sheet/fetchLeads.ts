import type { Lead } from "@/common/types/lead";
import { mapSheetToLeads } from "@/common/utils/leadMapper";

export async function fetchSheetLeads(): Promise<Lead[]> {
  const id = process.env.LEADS_SHEET_ID;
  const gid = process.env.LEADS_SHEET_GID;
  if (!id || !gid) throw new Error("Set LEADS_SHEET_ID and LEADS_SHEET_GID in frontend/.env.local, then restart.");

  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/export?format=csv&gid=${encodeURIComponent(gid)}`;
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  // A private sheet answers with a Google sign-in page instead of CSV.
  if (!response.ok || !response.headers.get("content-type")?.includes("text/csv")) {
    throw new Error("Google did not return the sheet. Check the sheet ID and that link sharing is on.");
  }
  return mapSheetToLeads(await response.text());
}
