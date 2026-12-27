import { Suspense, type ReactNode } from "react";
import { Card } from "./Card";
import { EmptyState } from "./EmptyState";

/** Needed around components that read the URL (useParams, useSearchParams). */
export function SearchParamsBoundary({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Card><EmptyState title="Loading…" /></Card>}>{children}</Suspense>;
}
