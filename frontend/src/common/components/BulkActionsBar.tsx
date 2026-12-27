"use client";

import { useState } from "react";
import { STAGES, type Stage } from "@/common/constants/stages";
import { plural, stagePatch, systemActivity } from "@/common/utils/lead";
import { TEAM } from "@/config/app.config";
import { useLeads } from "@/store/LeadsProvider";
import { Banner } from "./Banner";
import { Button } from "./Button";

const DARK = "min-h-10 rounded-lg border border-white/25 bg-ink px-2 text-[13px] text-white";

interface BulkActionsBarProps {
  selected: string[];
  onDone: (message: string) => void;
}

/** Assign, move or delete the selected leads. */
export function BulkActionsBar({ selected, onDone }: BulkActionsBarProps) {
  const { updateLeads, removeLeads } = useLeads();
  const [confirming, setConfirming] = useState(false);
  if (!selected.length) return null;
  const count = plural(selected.length, "lead");

  return (
    <>
      <div role="region" aria-label="Bulk actions" className="sticky top-16 z-10 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-[10px] bg-ink px-3 py-2 text-[13px] text-white lg:top-2">
        <b>{selected.length} selected</b>
        <span aria-hidden className="w-full max-sm:order-1 sm:hidden" />
        <select
          aria-label="Assign to"
          value=""
          className={`${DARK} max-sm:order-1 max-sm:w-0 max-sm:grow`}
          onChange={({ target: { value } }) => {
            const owner = value === "none" ? null : value;
            void updateLeads(selected, (lead) => ({
              owner,
              activity: [...lead.activity, systemActivity(owner ? `Assigned to ${owner}` : "Unassigned")],
            }));
            onDone(owner ? `${count} assigned to ${owner}.` : `${count} unassigned.`);
          }}
        >
          <option value="">Assign to…</option>
          {TEAM.map((name) => <option key={name}>{name}</option>)}
          <option value="none">Unassigned</option>
        </select>
        <select
          aria-label="Move to stage"
          value=""
          className={`${DARK} max-sm:order-1 max-sm:w-0 max-sm:grow`}
          onChange={({ target: { value } }) => {
            void updateLeads(selected, (lead) => stagePatch(lead, value as Stage));
            onDone(`${count} moved to ${value}.`);
          }}
        >
          <option value="">Move to stage…</option>
          {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
        </select>
        <button type="button" className={`${DARK} max-sm:ml-auto`} onClick={() => setConfirming(true)}>Delete</button>
        <button type="button" className={`${DARK} sm:ml-auto`} onClick={() => onDone("")}>Clear selection</button>
      </div>
      {confirming && (
        <Banner
          tone="danger"
          action={
            <>
              <Button
                variant="danger"
                onClick={() => {
                  void removeLeads(selected);
                  setConfirming(false);
                  onDone(`${count} deleted.`);
                }}
              >
                Delete
              </Button>
              <Button onClick={() => setConfirming(false)}>Keep</Button>
            </>
          }
        >
          Delete {count}? They will be removed from every list. The Google Sheet is not changed.
        </Banner>
      )}
    </>
  );
}
