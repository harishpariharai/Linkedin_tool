"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AssigneeSelect, Banner, BulkActionsBar, Button, Card, Checkbox, Chip, EmptyState, LeadsGate, PageHeader, PillButton, Select } from "@/common/components";
import type { Lead } from "@/common/types/lead";
import { cn } from "@/common/utils/cn";
import { daysBetween } from "@/common/utils/date";
import { firstSentAt } from "@/common/utils/lead";
import { buildQueue, QUEUE_COLUMNS, type QueueEntry } from "@/common/utils/queue";
import { FOLLOW_UP_WAIT_DAYS, TEAM } from "@/config/app.config";
import { useLeads } from "@/store/LeadsProvider";

const CARDS_SHOWN = 3;
const NO_FILTERS = { source: "all", owner: "all", due: "all", period: "all" };
const PERIODS = [["today", "Today", 0, 0], ["yesterday", "Yesterday", 1, 1], ["week", "This week", 0, 6], ["all", "All time", 0, Infinity]] as const;

function dueLabel(due: number | null) {
  if (due === null) return "No date";
  if (due === 0) return "Due today";
  const days = `${Math.abs(due)} day${Math.abs(due) === 1 ? "" : "s"}`;
  return due > 0 ? `Overdue ${days}` : `In ${days}`;
}

const DueChip = ({ due }: { due: number | null }) => (
  <Chip tone={due === null || due < 0 ? "neutral" : due > 0 ? "danger" : "warning"}>{dueLabel(due)}</Chip>
);

export function QueueView() {
  const stage = useSearchParams().get("stage");
  const column = QUEUE_COLUMNS.find(({ id }) => id === stage);
  return (
    <>
      <PageHeader title={column?.title ?? "Today's queue"} subtitle={column ? column.hint : "Every lead you have messaged, by where it stands"} />
      <LeadsGate>{(leads, now) => <Queue key={stage} leads={leads} now={now} column={column} />}</LeadsGate>
    </>
  );
}

function Queue({ leads, now, column }: { leads: Lead[]; now: Date; column?: (typeof QUEUE_COLUMNS)[number] }) {
  const { updateLeads } = useLeads();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const set = (patch: Partial<typeof NO_FILTERS>) => setFilters({ ...filters, ...patch });

  const base = buildQueue(leads, now).filter(
    ({ lead, due }) =>
      (filters.source === "all" || lead.source === filters.source) &&
      (filters.owner === "all" || (lead.owner ?? "none") === filters.owner) &&
      (filters.due === "all" || (due !== null && due >= 0 && (filters.due === "overdue" ? due > 0 : due === 0))),
  );
  const inPeriod = ({ lead }: QueueEntry, key: string) => {
    const period = PERIODS.find(([id]) => id === key)!;
    const sentAt = firstSentAt(lead);
    if (key === "all") return true;
    const days = sentAt ? daysBetween(sentAt, now) : Infinity;
    return days >= period[2] && days <= period[3];
  };
  const entries = base.filter((entry) => inPeriod(entry, filters.period)).sort((a, b) => (b.due ?? -999) - (a.due ?? -999));
  const inColumn = column ? entries.filter((entry) => entry.column === column.id) : entries;
  const selection = inColumn.filter(({ lead }) => selected.includes(lead.id)).map(({ lead }) => lead.id);
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);
  const checkbox = (lead: Lead) => <Checkbox label={`Select ${lead.name}`} checked={selected.includes(lead.id)} onChange={() => toggle(lead.id)} />;
  const assignee = (lead: Lead) => <AssigneeSelect label={`Assignee for ${lead.name}`} className="min-h-10 max-w-36 text-xs lg:min-h-8" value={lead.owner} onChange={(owner) => void updateLeads([lead.id], { owner })} />;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-line bg-white px-4.5 py-3.5 text-[13px]">
        <b>Follow-up rule</b>
        <span>No reply in <b>{FOLLOW_UP_WAIT_DAYS[0]} days</b> → next follow-up</span>
        <span>Reply → <b>Replied</b></span>
        <span>No reply after <b>Follow-up 5</b> → <b>Cold / Nurture</b></span>
        <Link href="/rules" className="font-semibold text-brand sm:ml-auto hover:underline">See rules</Link>
      </div>
      <div className="filter-bar text-[13px]">
        <Select aria-label="Source" className="sm:w-auto" value={filters.source} onChange={(e) => set({ source: e.target.value })}>
          <option value="all">Source: All</option><option value="auto">Auto LinkedIn</option><option value="organic">Organic</option>
        </Select>
        <Select aria-label="Assignee" className="sm:w-auto" value={filters.owner} onChange={(e) => set({ owner: e.target.value })}>
          <option value="all">Assignee: All</option><option value="none">Unassigned</option>
          {TEAM.map((name) => <option key={name}>{name}</option>)}
        </Select>
        <Select aria-label="Due" className="sm:w-auto" value={filters.due} onChange={(e) => set({ due: e.target.value })}>
          <option value="all">Due: All</option><option value="today">Due today</option><option value="overdue">Overdue</option>
        </Select>
        <div role="group" aria-label="First message sent" className="col-span-2 flex flex-wrap items-center gap-2">
        <span className="text-muted max-sm:w-full sm:ml-2">First message sent:</span>
        {PERIODS.map(([key, label]) => (
          <PillButton key={key} active={filters.period === key} count={base.filter((entry) => inPeriod(entry, key)).length} onClick={() => set({ period: key })}>{label}</PillButton>
        ))}
        </div>
        {Object.values(filters).some((value) => value !== "all") && <Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
      </div>

      <BulkActionsBar selected={selection} onDone={(message) => { setSelected([]); setNotice(message); }} />
      {notice && <Banner tone="success" action={<Button onClick={() => setNotice("")}>Dismiss</Button>}>{notice}</Banner>}

      {column ? (
        <Card className="overflow-x-auto p-0">
          <div className="flex items-center gap-3 p-4 text-sm">
            <Link href="/queue" className="text-brand hover:underline">← Back to Today&apos;s queue</Link>
            <b>{inColumn.length}</b> in this stage
          </div>
          {inColumn.length ? (
            <table className="stack-table w-full xl:min-w-[900px] text-[13px]">
              <thead className="bg-canvas text-left text-xs text-muted">
                <tr>{["", "Lead", "Company", "Last activity", "Next step", "Due", "Assignee", "Action"].map((title) => <th key={title} scope="col" className="p-3 font-semibold">{title}</th>)}</tr>
              </thead>
              <tbody>
                {inColumn.map(({ lead, due, last, next }) => (
                  <tr key={lead.id} className="border-t border-line-soft">
                    <td className="stack-check p-3">{checkbox(lead)}</td>
                    <td className="stack-title p-3 font-semibold">{lead.name}</td>
                    <td data-label="Company" className="p-3">{lead.company || "—"}</td>
                    <td data-label="Last activity" className="p-3">{last}</td>
                    <td data-label="Next step" className="p-3">{next}</td>
                    <td data-label="Due" className="p-3"><DueChip due={due} /></td>
                    <td data-label="Assignee" className="p-3">{assignee(lead)}</td>
                    <td data-label="Action" className="p-3"><Link href={`/leads/${lead.id}`} className="font-semibold text-brand hover:underline">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No leads in this stage" />
          )}
        </Card>
      ) : (
        <>
          {!base.length && filters === NO_FILTERS && (
            <Banner tone="warning" action={<Link href="/leads" className="font-semibold underline">Go to Leads</Link>}>
              The queue fills up once you message leads or move them past New.
            </Banner>
          )}
          <div className="overflow-x-auto pb-2">
            <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(8,250px)]">
              {QUEUE_COLUMNS.map(({ id, title, hint }) => {
                const list = entries.filter((entry) => entry.column === id);
                return (
                  <section key={id} className={cn("flex flex-col gap-2 rounded-xl border p-2.5", id === "star" ? "border-warning/30 bg-warning-soft/40" : "border-transparent bg-subtle")}>
                    <div className="flex items-center justify-between px-1">
                      <h2 className="text-[13px] font-bold">{title}</h2>
                      <span className="text-[11px] font-semibold text-body">{list.length}</span>
                    </div>
                    <p className="px-1 text-[11px] leading-snug text-muted">{hint}</p>
                    {list.slice(0, CARDS_SHOWN).map(({ lead, due, last, next }) => (
                      <article key={lead.id} className="flex flex-col gap-1.5 rounded-[10px] border border-line bg-white p-3 text-xs">
                        <div className="flex items-start gap-2">
                          {checkbox(lead)}
                          <Link href={`/leads/${lead.id}`} className="min-w-0 text-[13px] font-semibold hover:underline">{lead.name}</Link>
                        </div>
                        <span className="text-muted">{lead.company}</span>
                        <span className="line-clamp-2">{last}</span>
                        <span className={cn(due === null || due < 0 ? "text-muted" : due > 0 ? "font-semibold text-danger" : "font-semibold text-warning")}>{next}</span>
                        {assignee(lead)}
                      </article>
                    ))}
                    {!list.length && <div className="rounded-[10px] border border-dashed border-control bg-white p-3.5 text-center text-xs text-muted">No leads here</div>}
                    {list.length > CARDS_SHOWN && <Link href={`/queue?stage=${id}`} className="rounded-lg border border-control bg-white p-2.5 text-xs font-semibold text-brand">+ {list.length - CARDS_SHOWN} more · View all</Link>}
                  </section>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}
