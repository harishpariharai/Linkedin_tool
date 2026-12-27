"use client";

import { useRef, useState } from "react";
import { Banner, BulkActionsBar, Button, Card, EmptyState, Input, LeadsGate, PageHeader, PillButton, Select, SyncButton } from "@/common/components";
import { STAGES } from "@/common/constants/stages";
import type { Lead } from "@/common/types/lead";
import { daysBetween } from "@/common/utils/date";
import { plural, systemActivity } from "@/common/utils/lead";
import { mapSheetToLeads } from "@/common/utils/leadMapper";
import { TEAM } from "@/config/app.config";
import { useLeads } from "@/store/LeadsProvider";
import { AddLeadDialog } from "./AddLeadDialog";
import { LeadsTable } from "./LeadsTable";

const MODES = {
  all: { title: "Leads", subtitle: "Every lead from the Google Sheet, plus the ones you add", keep: () => true },
  unassigned: { title: "Unassigned leads", subtitle: "Leads nobody owns yet. Assign each one so its first message goes out.", keep: (lead: Lead) => !lead.owner },
  clients: { title: "Clients", subtitle: "Leads you have won", keep: (lead: Lead) => lead.stage === "Client" },
};

const NO_FILTERS = { source: "all", search: "", days: "all", owner: "all", stage: "all", contact: "all", tier: "all" };

export function LeadsView({ mode }: { mode: keyof typeof MODES }) {
  const { leads, syncedAt, createLeads } = useLeads();
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState({ tone: "success" as "success" | "danger", text: "" });
  const file = useRef<HTMLInputElement>(null);
  const { title, subtitle, keep } = MODES[mode];
  const say = (text: string, tone: "success" | "danger" = "success") => setNotice({ tone, text });

  const importCsv = async (upload: File) => {
    try {
      const known = new Set(leads.map((lead) => lead.id));
      const rows = mapSheetToLeads(await upload.text(), "organic");
      const fresh = rows.filter((lead) => !known.has(lead.id));
      await createLeads(fresh);
      say(`${plural(fresh.length, "lead")} imported as Organic, ${rows.length - fresh.length} already here.`);
    } catch (cause) {
      say(cause instanceof Error ? cause.message : "Could not read that file.", "danger");
    }
  };

  return (
    <>
      <PageHeader
        title={title}
        subtitle={syncedAt && mode === "all" ? `Sheet synced at ${syncedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}` : subtitle}
        actions={
          <>
            <SyncButton />
            <input
              ref={file}
              type="file"
              accept=".csv"
              hidden
              onChange={(event) => {
                const [upload] = event.target.files ?? [];
                event.target.value = "";
                if (upload) void importCsv(upload);
              }}
            />
            <Button onClick={() => file.current?.click()} disabled={!syncedAt}>Import CSV</Button>
            <Button variant="primary" onClick={() => setAdding(true)}>+ Add lead</Button>
          </>
        }
      />
      {adding && (
        <AddLeadDialog
          onClose={() => setAdding(false)}
          onAdd={(lead) => {
            void createLeads([lead]);
            setAdding(false);
            say(`${lead.name} added.`);
          }}
        />
      )}
      {notice.text && <Banner tone={notice.tone} action={<Button onClick={() => say("")}>Dismiss</Button>}>{notice.text}</Banner>}
      <LeadsGate>{(all, now) => <LeadsList leads={all.filter(keep)} now={now} mode={mode} onNotice={say} />}</LeadsGate>
    </>
  );
}

interface LeadsListProps {
  leads: Lead[];
  now: Date;
  mode: keyof typeof MODES;
  onNotice: (text: string) => void;
}

function LeadsList({ leads, now, mode, onNotice }: LeadsListProps) {
  const { updateLeads } = useLeads();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const set = (patch: Partial<typeof NO_FILTERS>) => setFilters({ ...filters, ...patch });

  const query = filters.search.trim().toLowerCase();
  const tierOf = (lead: Lead) => lead.tier.toLowerCase();
  const matching = leads.filter(
    (lead) =>
      (!query || [lead.name, lead.company, lead.email, lead.postText].some((text) => text.toLowerCase().includes(query))) &&
      (filters.days === "all" || (lead.addedOn !== "" && daysBetween(lead.addedOn, now) < Number(filters.days))) &&
      (filters.owner === "all" || (lead.owner ?? "none") === filters.owner) &&
      (filters.stage === "all" || lead.stage === filters.stage) &&
      (filters.tier === "all" || tierOf(lead) === filters.tier) &&
      (filters.contact === "all" || (filters.contact !== "email" ? lead.whatsapp !== "" : true)) &&
      (!["email", "both"].includes(filters.contact) || lead.email !== ""),
  );
  const shown = matching.filter((lead) => filters.source === "all" || lead.source === filters.source);
  const visibleSelection = shown.filter((lead) => selected.has(lead.id)).map((lead) => lead.id);

  return (
    <>
      <div role="group" aria-label="Lead source" className="flex flex-wrap gap-2">
        {[["all", "All leads"], ["auto", "Auto LinkedIn"], ["organic", "Organic"]].map(([key, label]) => (
          <PillButton key={key} active={filters.source === key} count={matching.filter((lead) => key === "all" || lead.source === key).length} onClick={() => set({ source: key })}>
            {label}
          </PillButton>
        ))}
      </div>
      <div className="filter-bar">
        <Input type="search" aria-label="Search leads" placeholder="Search name, email, company, post text…" className="col-span-2 sm:w-auto sm:flex-[1_1_260px]" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
        <Select aria-label="Date" className="sm:w-auto" value={filters.days} onChange={(e) => set({ days: e.target.value })}>
          <option value="all">Date: Any</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option>
        </Select>
        {mode !== "unassigned" && (
          <Select aria-label="Assigned to" className="sm:w-auto" value={filters.owner} onChange={(e) => set({ owner: e.target.value })}>
            <option value="all">Assigned: Anyone</option><option value="none">Unassigned</option>
            {TEAM.map((name) => <option key={name}>{name}</option>)}
          </Select>
        )}
        {mode !== "clients" && (
          <Select aria-label="Status" className="sm:w-auto" value={filters.stage} onChange={(e) => set({ stage: e.target.value })}>
            <option value="all">Status: All</option>
            {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
          </Select>
        )}
        <Select aria-label="Tier" className="sm:w-auto" value={filters.tier} onChange={(e) => set({ tier: e.target.value })}>
          <option value="all">Tier: All</option>
          {[...new Set(leads.map(tierOf))].filter(Boolean).sort().map((tier) => <option key={tier}>{tier}</option>)}
        </Select>
        <Select aria-label="Contact available" className="sm:w-auto" value={filters.contact} onChange={(e) => set({ contact: e.target.value })}>
          <option value="all">Has: any</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="both">Both</option>
        </Select>
      </div>

      <BulkActionsBar selected={visibleSelection} onDone={(message) => { setSelected(new Set()); onNotice(message); }} />

      {shown.length ? (
        <LeadsTable
          leads={shown}
          now={now}
          selected={selected}
          onSelect={(ids, on) => {
            const next = new Set(selected);
            ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
            setSelected(next);
          }}
          onAssign={(lead, owner) => {
            void updateLeads([lead.id], ({ activity }) => ({ owner, activity: [...activity, systemActivity(owner ? `Assigned to ${owner}` : "Unassigned")] }));
            onNotice(owner ? `${lead.name} assigned to ${owner}.` : `${lead.name} is unassigned.`);
          }}
        />
      ) : (
        <Card>
          {leads.length ? (
            <EmptyState title="No leads match these filters"><button type="button" className="text-brand hover:underline" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button></EmptyState>
          ) : (
            <EmptyState title={mode === "clients" ? "No clients yet" : mode === "unassigned" ? "Every lead is assigned" : "No leads yet"}>
              {mode === "clients" ? "Move a lead to the Client stage and it shows up here." : "New leads from the sheet show up here after a sync."}
            </EmptyState>
          )}
        </Card>
      )}
    </>
  );
}
