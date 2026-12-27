"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Lead, LeadPatch } from "@/common/types/lead";
import { leadService } from "@/services/leadService";

interface LeadsContextValue {
  leads: Lead[];
  loading: boolean;
  error: string;
  syncedAt: Date | null;
  refresh: () => Promise<void>;
  createLeads: (leads: Lead[]) => Promise<void>;
  /** Pass a function when the change depends on the lead, e.g. adding to its activity. */
  updateLeads: (ids: string[], patch: LeadPatch | ((lead: Lead) => LeadPatch)) => Promise<void>;
  removeLeads: (ids: string[]) => Promise<void>;
}

const LeadsContext = createContext<LeadsContextValue | null>(null);

export function LeadsProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [syncedAt, setSyncedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      setLeads(await leadService.list());
      setSyncedAt(new Date());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load leads.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request finishes
    void load();
  }, [load]);

  const value = useMemo<LeadsContextValue>(() => {
    /** Shows the change at once; if saving fails, reloads the real data and explains why. */
    const save = async (apply: (current: Lead[]) => Lead[], persist: () => Promise<unknown>) => {
      setLeads(apply);
      try {
        await persist();
      } catch (cause) {
        await load();
        setError(cause instanceof Error ? cause.message : "Could not save the change.");
      }
    };
    return {
      leads,
      loading,
      error,
      syncedAt,
      refresh: () => {
        setLoading(true);
        return load();
      },
      createLeads: (added) =>
        save(
          (all) => [...added, ...all],
          () => Promise.all(added.map((lead) => leadService.create(lead))),
        ),
      updateLeads: (ids, patch) => {
        const patches = new Map(
          leads
            .filter((lead) => ids.includes(lead.id))
            .map((lead) => [lead.id, typeof patch === "function" ? patch(lead) : patch]),
        );
        return save(
          (all) => all.map((lead) => ({ ...lead, ...patches.get(lead.id) })),
          () => Promise.all([...patches].map(([id, change]) => leadService.update(id, change))),
        );
      },
      removeLeads: (ids) =>
        save(
          (all) => all.filter((lead) => !ids.includes(lead.id)),
          () => Promise.all(ids.map((id) => leadService.remove(id))),
        ),
    };
  }, [leads, loading, error, syncedAt, load]);

  return <LeadsContext value={value}>{children}</LeadsContext>;
}

export function useLeads(): LeadsContextValue {
  const value = useContext(LeadsContext);
  if (!value) throw new Error("useLeads must be used inside LeadsProvider");
  return value;
}
