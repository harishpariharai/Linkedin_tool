"use client";

import { useLeads } from "@/store/LeadsProvider";
import { Button } from "./Button";

export function SyncButton() {
  const { loading, refresh } = useLeads();
  return <Button onClick={() => void refresh()} disabled={loading}>{loading ? "Syncing…" : "Sync now"}</Button>;
}
