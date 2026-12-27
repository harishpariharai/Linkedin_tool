import type { Metadata } from "next";
import { LeadsView } from "@/features/leads/LeadsView";

export const metadata: Metadata = { title: "Unassigned leads" };

export default function UnassignedPage() {
  return <LeadsView mode="unassigned" />;
}
