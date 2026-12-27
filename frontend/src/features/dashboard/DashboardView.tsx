"use client";

import Link from "next/link";
import { useState } from "react";
import { Card, LeadsGate, PageHeader, Select, StatCard, SyncButton } from "@/common/components";
import type { Lead } from "@/common/types/lead";
import { cn } from "@/common/utils/cn";
import { formatDay } from "@/common/utils/date";
import { firstReplyAt, firstSentAt, plural } from "@/common/utils/lead";
import { TEAM } from "@/config/app.config";
import { funnel, inRange, percent, presetRange, previousRange, queueSummary, summarize } from "./metrics";
import { RangePicker, type RangeChoice } from "./RangePicker";

const TEAM_COLUMNS = ["Teammate", "Leads assigned", "First messages", "Replies", "Reply rate", "Prospects ★", "Clients won"];
const TH = "px-3 py-2.5 text-left text-xs font-semibold text-muted whitespace-nowrap";
const TD = "border-t border-line-soft px-3 py-3";

function change(current: number, previous: number): string {
  if (current === previous) return "Same as the period before";
  return `${current > previous ? "+" : "−"}${Math.abs(current - previous)} vs the period before`;
}

export function DashboardView() {
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Leads from the Google Sheet, activity from your team" actions={<SyncButton />} />
      <LeadsGate>{(leads, now) => <DashboardContent leads={leads} now={now} />}</LeadsGate>
    </>
  );
}

function DashboardContent({ leads, now }: { leads: Lead[]; now: Date }) {
  const [choice, setChoice] = useState<RangeChoice>("month");
  const [source, setSource] = useState("all");
  const [owner, setOwner] = useState("all");

  const range = typeof choice === "string" ? presetRange(choice, now) : choice;
  const mine = leads.filter((lead) => owner === "all" || lead.owner === owner);
  const shown = mine.filter((lead) => source === "all" || lead.source === source);
  const current = summarize(shown, range);
  const before = summarize(shown, previousRange(range));
  const queue = queueSummary(shown, now);
  const added = shown.filter((lead) => inRange(lead.addedOn, range));
  const unassigned = shown.filter((lead) => !lead.owner).length;
  const latest = shown.reduce((max, lead) => (lead.addedOn > max ? lead.addedOn : max), "");

  const queueRows = [
    { title: "Replies waiting for you", hint: "Lead replied, nobody has answered yet", count: queue.repliesWaiting, href: "/queue?stage=replied", tone: "text-danger" },
    { title: "Follow-ups due", hint: "Due today or earlier", count: queue.followUpsDue, href: "/queue", tone: "" },
    { title: "Leads not assigned", hint: "Nobody owns these yet", count: unassigned, href: "/leads/unassigned", tone: "" },
    { title: "Overdue", hint: "Missed their date", count: queue.overdue, href: "/queue", tone: "text-warning" },
  ];

  return (
    <>
      <div className="filter-bar">
        <RangePicker value={choice} now={now} onChange={setChoice} />
        <Select aria-label="Source" className="sm:w-auto" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="all">Source: All</option>
          <option value="auto">Auto LinkedIn</option>
          <option value="organic">Organic</option>
        </Select>
        <Select aria-label="Assignee" className="sm:w-auto" value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="all">Assignee: All</option>
          {TEAM.map((name) => <option key={name}>{name}</option>)}
        </Select>
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 xl:grid-cols-6">
        <StatCard label="New leads" value={current.added} note={current.added || !latest ? change(current.added, before.added) : `Latest lead: ${formatDay(latest)}`} />
        <StatCard label="First messages sent" value={current.contacted} note={change(current.contacted, before.contacted)} />
        <StatCard label="Replies received" value={current.replied} note={change(current.replied, before.replied)} />
        <StatCard label="Follow-ups due" value={queue.followUpsDue} note={`${queue.overdue} overdue`} />
        <StatCard label="Prospects ★ (open)" value={queue.prospects} note="Right now" />
        <StatCard label="Clients won" value={current.won} note={change(current.won, before.won)} />
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Today&apos;s queue</h2>
            <Link href="/queue" className="text-[13px] text-brand hover:underline">Open queue</Link>
          </div>
          {queueRows.map((row, index) => (
            <Link key={row.title} href={row.href} className={cn("flex min-h-11 items-center justify-between py-3", index > 0 && "border-t border-line-soft")}>
              <span>
                <span className="block text-sm font-semibold">{row.title}</span>
                <span className="text-xs text-muted">{row.hint}</span>
              </span>
              <span className={cn("text-lg font-bold", row.count > 0 && row.tone)}>{row.count}</span>
            </Link>
          ))}
        </Card>

        <Card className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="font-semibold">Pipeline</h2>
            <span className="text-xs text-muted">Leads added in this period · % = moved to next stage</span>
          </div>
          {funnel(added).map((step) => (
            <div key={step.label} className="grid grid-cols-[110px_1fr_76px] items-center gap-3 text-[13px] sm:grid-cols-[140px_1fr_76px]">
              <span className="font-medium">{step.label}</span>
              <span className="h-5.5 overflow-hidden rounded-md bg-line-soft">
                <span className="block h-full bg-brand" style={{ width: `${step.share}%` }} />
              </span>
              <span className="text-right"><b>{step.count}</b> {step.rate !== null && <span className="text-muted">{step.rate}%</span>}</span>
            </div>
          ))}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <h2 className="mb-2.5 font-semibold">Team</h2>
          <div className="overflow-x-auto rounded-lg">
            <table className="stack-table w-full text-[13px]">
              <thead>
                <tr>{TEAM_COLUMNS.map((title) => <th key={title} scope="col" className={TH}>{title}</th>)}</tr>
              </thead>
              <tbody>
                {TEAM.filter((name) => owner === "all" || owner === name).map((name) => {
                  const own = shown.filter((lead) => lead.owner === name);
                  const stats = summarize(own, range);
                  return (
                    <tr key={name}>
                      <td className={cn(TD, "stack-title font-semibold whitespace-nowrap")}>{name}</td>
                      {[own.length, stats.contacted, stats.replied, percent(stats.replied, stats.contacted), own.filter((lead) => lead.stage === "Prospect ★").length, stats.won].map((value, index) => <td key={index} data-label={TEAM_COLUMNS[index + 1]} className={TD}>{value}</td>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Auto vs Organic</h2>
          <div className="grid grid-cols-2 gap-3">
            {(["auto", "organic"] as const).map((key) => {
              const group = mine.filter((lead) => lead.source === key && inRange(lead.addedOn, range));
              const contacted = group.filter(firstSentAt).length;
              return (
                <div key={key} className={cn("flex flex-col gap-1 rounded-[10px] p-3.5 text-[13px]", source === key ? "bg-brand-soft ring-2 ring-brand" : "bg-canvas")}>
                  <span className="text-xs font-semibold text-muted">{key === "auto" ? "AUTO LINKEDIN" : "ORGANIC"}</span>
                  <span className="text-[22px] font-bold">{plural(group.length, "lead")}</span>
                  <span>Reply rate {percent(group.filter(firstReplyAt).length, contacted)}</span>
                  <span>Lead → client {percent(group.filter((lead) => lead.stage === "Client").length, group.length)}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
