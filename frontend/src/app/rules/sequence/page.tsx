import type { Metadata } from "next";
import { SequenceView } from "@/features/rules/SequenceView";

export const metadata: Metadata = { title: "Follow-up sequence" };

export default function SequencePage() {
  return <SequenceView />;
}
