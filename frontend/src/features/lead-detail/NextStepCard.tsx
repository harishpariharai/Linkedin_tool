"use client";

import { useState } from "react";
import { Button, Card, Field, Input } from "@/common/components";
import type { Lead } from "@/common/types/lead";
import { dayKey, formatDateTime } from "@/common/utils/date";
import { firstName, systemActivity } from "@/common/utils/lead";
import { queueEntry } from "@/common/utils/queue";
import { useLeads } from "@/store/LeadsProvider";

function nextStep(lead: Lead, now: Date): string {
  const name = firstName(lead.name);
  if (lead.stage === "New") return "No message sent yet. Review the draft and send the first message.";
  if (lead.stage === "Client") return `${name} is a client. Hand over to delivery and stop sales follow-ups.`;
  if (lead.stage === "Lost") return "Marked lost. No more messages needed.";
  return `${queueEntry(lead, now)?.next}.`;
}

export function NextStepCard({ lead, now }: { lead: Lead; now: Date }) {
  const { updateLeads } = useLeads();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const save = () => {
    if (!at || new Date(at) <= new Date()) return setError("Pick a time in the future.");
    void updateLeads([lead.id], ({ activity }) => ({
      reminder: { at, note: note.trim() || "Follow up" },
      activity: [...activity, systemActivity("Reminder set", formatDateTime(at))],
    }));
    setOpen(false);
  };

  return (
    <Card className="flex flex-col gap-2.5 border-warning/30 bg-warning-soft/30">
      <h2 className="text-[15px] font-semibold">Next step</h2>
      <p className="text-sm">{nextStep(lead, now)}</p>
      {lead.reminder && !open && (
        <div className="flex items-start justify-between gap-2 rounded-[10px] border border-warning/30 bg-white px-3 py-2.5 text-[13px]">
          <span><b>Reminder · {formatDateTime(lead.reminder.at)}</b><br />{lead.reminder.note}</span>
          <button type="button" className="text-xs font-semibold text-danger" onClick={() => void updateLeads([lead.id], { reminder: null })}>Remove</button>
        </div>
      )}
      {open ? (
        <div className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-white p-3">
          <Field label="Date and time" error={error}><Input type="datetime-local" min={`${dayKey(now)}T00:00`} value={at} onChange={(event) => { setAt(event.target.value); setError(""); }} /></Field>
          <Field label="Note"><Input value={note} placeholder={`Follow up with ${firstName(lead.name)}`} onChange={(event) => setNote(event.target.value)} /></Field>
          <div className="flex gap-2">
            <Button variant="primary" onClick={save}>Save reminder</Button>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button className="self-start" onClick={() => { setAt(lead.reminder?.at ?? ""); setNote(lead.reminder?.note ?? ""); setOpen(true); }}>
          {lead.reminder ? "Change reminder" : "Set reminder"}
        </Button>
      )}
    </Card>
  );
}
