import type { Metadata } from "next";
import { LeadsView } from "@/features/leads/LeadsView";

export const metadata: Metadata = { title: "Leads" };

export default function LeadsPage() {
  return <LeadsView mode="all" />;
}
