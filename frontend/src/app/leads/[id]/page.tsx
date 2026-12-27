import type { Metadata } from "next";
import { SearchParamsBoundary } from "@/common/components";
import { LeadDetailView } from "@/features/lead-detail/LeadDetailView";

export const metadata: Metadata = { title: "Lead" };

export default function LeadDetailPage() {
  return (
    <SearchParamsBoundary>
      <LeadDetailView />
    </SearchParamsBoundary>
  );
}
