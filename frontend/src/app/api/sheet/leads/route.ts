import { connection } from "next/server";
import { fetchSheetLeads } from "@/server/sheet/fetchLeads";

export async function GET() {
  await connection(); // always read the sheet at request time
  try {
    return Response.json(await fetchSheetLeads(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not read the sheet.";
    return Response.json({ message }, { status: 502 });
  }
}
