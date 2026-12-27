import type { Metadata } from "next";
import { SearchParamsBoundary } from "@/common/components";
import { QueueView } from "@/features/queue/QueueView";

export const metadata: Metadata = { title: "Today's queue" };

export default function QueuePage() {
  return (
    <SearchParamsBoundary>
      <QueueView />
    </SearchParamsBoundary>
  );
}
