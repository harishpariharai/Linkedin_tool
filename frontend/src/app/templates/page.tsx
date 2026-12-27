import type { Metadata } from "next";
import { TemplatesView } from "@/features/templates/TemplatesView";

export const metadata: Metadata = { title: "Templates & AI" };

export default function TemplatesPage() {
  return <TemplatesView />;
}
