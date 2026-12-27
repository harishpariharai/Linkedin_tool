import type { Metadata } from "next";
import { RulesView } from "@/features/rules/RulesView";

export const metadata: Metadata = { title: "Automation rules" };

export default function RulesPage() {
  return <RulesView />;
}
