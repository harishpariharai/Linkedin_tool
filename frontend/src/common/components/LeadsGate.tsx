"use client";

import type { ReactNode } from "react";
import type { Lead } from "@/common/types/lead";
import { useLeads } from "@/store/LeadsProvider";
import { Banner } from "./Banner";
import { Button } from "./Button";
import { Card } from "./Card";
import { EmptyState } from "./EmptyState";

/** Shows loading and error states, then renders its children with the leads. */
export function LeadsGate({ children }: { children: (leads: Lead[], now: Date) => ReactNode }) {
  const { leads, loading, error, syncedAt, refresh } = useLeads();
  return (
    <>
      {error && (
        <Banner tone="danger" action={<Button onClick={() => void refresh()} disabled={loading}>Try again</Button>}>
          {error}
        </Banner>
      )}
      {syncedAt ? children(leads, syncedAt) : loading && <Card><EmptyState title="Loading leads…" /></Card>}
    </>
  );
}
