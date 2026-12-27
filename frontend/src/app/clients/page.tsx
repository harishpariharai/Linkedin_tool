import type { Metadata } from "next";
import { LeadsView } from "@/features/leads/LeadsView";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage() {
  return <LeadsView mode="clients" />;
}
