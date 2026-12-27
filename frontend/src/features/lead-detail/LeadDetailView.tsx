"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AssigneeSelect, Button, Card, Chip, EmptyState, Field, Input, LeadsGate, Select, Textarea } from "@/common/components";
import { CHANNEL_LABELS } from "@/common/constants/channels";
import { STAGES, type Stage } from "@/common/constants/stages";
import type { Lead, LeadPatch } from "@/common/types/lead";
import { cn } from "@/common/utils/cn";
import { formatDateTime } from "@/common/utils/date";
import { plural, reachedAt, stagePatch, systemActivity } from "@/common/utils/lead";
import { useLeads } from "@/store/LeadsProvider";
import { Composer } from "./Composer";
import { NextStepCard } from "./NextStepCard";

const CONTACT_FIELDS = [
  ["name", "Name", "text"], ["email", "Email", "email"], ["whatsapp", "WhatsApp", "tel"], ["linkedinUrl", "LinkedIn profile", "text"],
  ["company", "Company", "text"], ["companySize", "Company size", "text"], ["tags", "Tags", "text"],
] as const;
const DEAL_FIELDS = [["service", "Service", "text"], ["dealValue", "Est. value", "text"], ["closeDate", "Expected close", "date"]] as const;
const LABELS = Object.fromEntries([...CONTACT_FIELDS, ...DEAL_FIELDS, ["notes", "Notes", ""], ["stage", "Stage", ""], ["owner", "Assignee", ""]].map(([key, label]) => [key, label]));

type FormKey = (typeof CONTACT_FIELDS)[number][0] | (typeof DEAL_FIELDS)[number][0] | "notes" | "stage" | "owner";
type FormChanges = Partial<Pick<Lead, FormKey>>;

function validate({ name, email, whatsapp }: Lead): Partial<Record<FormKey, string>> {
  return {
    ...(!name.trim() && { name: "Name is required." }),
    ...(email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && { email: "Enter a valid email, like name@company.com." }),
    ...(whatsapp && !/^\+?[0-9 ()-]{8,20}$/.test(whatsapp) && { whatsapp: "Use digits with country code, like +91 98765 43210." }),
  };
}

export function LeadDetailView() {
  const { id } = useParams<{ id: string }>();
  return (
    <LeadsGate>
      {(leads, now) => {
        const lead = leads.find((item) => item.id === id);
        return lead ? <LeadDetail key={lead.id} lead={lead} now={now} /> : (
          <Card><EmptyState title="Lead not found"><Link href="/leads" className="text-brand hover:underline">Back to Leads</Link></EmptyState></Card>
        );
      }}
    </LeadsGate>
  );
}

function LeadDetail({ lead, now }: { lead: Lead; now: Date }) {
  const { updateLeads } = useLeads();
  const [changes, setChanges] = useState<FormChanges>({});
  const [saved, setSaved] = useState(false);
  const form = { ...lead, ...changes };
  const changed = (Object.keys(changes) as FormKey[]).filter((key) => changes[key] !== lead[key]);
  const errors = validate(form);
  const invalid = changed.length > 0 && Object.keys(errors).length > 0;
  const starred = lead.stage === "Prospect ★";
  const edit = (patch: FormChanges) => { setChanges({ ...changes, ...patch }); setSaved(false); };

  const save = () => {
    void updateLeads([lead.id], (current) => {
      const patch: LeadPatch = { ...Object.fromEntries(changed.map((key) => [key, changes[key]])), ...(changes.stage ? stagePatch(current, changes.stage) : {}) };
      const other = changed.filter((key) => key !== "stage").map((key) => LABELS[key]);
      return other.length ? { ...patch, activity: [...(patch.activity ?? current.activity), systemActivity("Profile updated", other.join(", "))] } : patch;
    });
    setChanges({});
    setSaved(true);
  };

  const toggleStar = () => {
    // Un-starring goes back to the furthest stage before Prospect.
    const previous: Stage = reachedAt(lead, "Replied") ? "In conversation" : lead.activity.some((event) => event.direction === "out") ? "Contacted" : "New";
    void updateLeads([lead.id], (current) => stagePatch(current, starred ? previous : "Prospect ★"));
    setChanges(Object.fromEntries(Object.entries(changes).filter(([key]) => key !== "stage")));
  };

  const inputs = (fields: typeof CONTACT_FIELDS | typeof DEAL_FIELDS) =>
    fields.map(([key, label, type]) => (
      <Field key={key} label={changed.includes(key) ? `${label} · edited` : label} error={changed.length ? errors[key] : undefined}>
        <Input type={type} value={form[key] ?? ""} aria-invalid={Boolean(changed.length && errors[key])} onChange={(event) => edit({ [key]: event.target.value })} />
      </Field>
    ));

  return (
    <>
      <Link href="/leads" className="self-start text-[13px] font-medium hover:text-brand">← Leads</Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span aria-hidden className="flex size-13 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg font-bold text-brand-dark">
            {lead.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">{lead.name}</h1>
            <div className="text-[13px] text-muted">{[lead.company, lead.country].filter(Boolean).join(" · ")}</div>
          </div>
          <Button aria-pressed={starred} className={cn(starred && "border-warning/40 bg-warning-soft text-warning")} onClick={toggleStar}>★ {starred ? "Starred" : "Star"}</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select aria-label="Stage" className="w-auto" value={form.stage} onChange={(event) => edit({ stage: event.target.value as Stage })}>
            {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
          </Select>
          <AssigneeSelect label="Assignee" value={form.owner} onChange={(owner) => edit({ owner })} />
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="flex flex-col gap-3">
          <h2 className="text-[15px] font-semibold">Contact &amp; source</h2>
          {inputs(CONTACT_FIELDS)}
          {lead.emails.length + lead.phones.length > 0 && (
            <div className="text-xs text-muted">
              All contacts in the sheet:
              <ul className="mt-1 break-all">{[...lead.emails, ...lead.phones].map(({ value, note }) => <li key={value}>{value}{note && ` (${note})`}</li>)}</ul>
            </div>
          )}
          <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-[13px] [&>dt]:text-muted">
            <dt>Source</dt><dd>{lead.source === "auto" ? "Auto LinkedIn" : "Organic"} · {lead.addedOn && formatDateTime(lead.addedOn)}</dd>
            {lead.tier && <><dt>Tier</dt><dd><Chip tone={/hot/i.test(lead.tier) ? "danger" : "neutral"}>{lead.tier}</Chip></dd></>}
            {lead.intentPoints !== null && <><dt>Intent points</dt><dd className="font-semibold">{lead.intentPoints}</dd></>}
            {lead.lookingFor && <><dt>Looking for</dt><dd>{lead.lookingFor}</dd></>}
            {lead.priority && <><dt>Priority</dt><dd>{lead.priority}</dd></>}
            {lead.why && <><dt>Why</dt><dd>{lead.why}</dd></>}
          </dl>
          {lead.postText && (
            <div className="rounded-[10px] bg-canvas p-3">
              <div className="text-[11px] font-semibold tracking-wide text-muted">{lead.source === "auto" ? "THE POST THAT BROUGHT THEM IN" : "HOW THEY CAME IN"}</div>
              <p className="my-1.5 max-h-60 overflow-y-auto text-[13px] leading-normal whitespace-pre-line">{lead.postText}</p>
              {lead.postUrl && <a href={lead.postUrl} target="_blank" rel="noreferrer" className="text-xs text-brand hover:underline">Open post on LinkedIn</a>}
            </div>
          )}
        </Card>

        <Composer lead={lead} />

        <div className="flex flex-col gap-4">
          <NextStepCard lead={lead} now={now} />
          <Card className="flex flex-col gap-3"><h2 className="text-[15px] font-semibold">Deal</h2>{inputs(DEAL_FIELDS)}</Card>
          <Card className="flex flex-col gap-2">
            <h2 className="text-[15px] font-semibold">Notes</h2>
            <Textarea aria-label="Notes for the team" rows={4} placeholder="Add a note for the team…" value={form.notes} onChange={(event) => edit({ notes: event.target.value })} />
          </Card>
        </div>
      </div>

      <Card>
        <h2 className="mb-2 text-[15px] font-semibold">Timeline</h2>
        {[...lead.activity].reverse().map((event) => (
          <div key={event.id} className="grid gap-x-3.5 gap-y-1 border-t border-line-soft py-2.5 text-[13px] sm:grid-cols-[130px_110px_1fr]">
            <span className="text-muted">{formatDateTime(event.at)}</span>
            <span><Chip>{CHANNEL_LABELS[event.channel]}</Chip></span>
            <span className="min-w-0"><b>{event.title}</b> <span className="line-clamp-2 text-muted">{event.text}</span></span>
          </div>
        ))}
        {lead.addedOn && <div className="border-t border-line-soft py-2.5 text-[13px]"><span className="text-muted">{formatDateTime(lead.addedOn)}</span> · <b>Lead captured</b> <span className="text-muted">{lead.search}</span></div>}
      </Card>

      <div role="region" aria-label="Save changes" className={cn("sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 text-[13px] font-medium shadow-lg", invalid ? "border-danger/20 bg-danger-soft text-danger" : changed.length ? "border-warning/20 bg-warning-soft text-warning" : "border-line bg-white text-muted", !changed.length && !saved && "max-lg:hidden")}>
        <span role="status">{invalid ? "Fix the highlighted fields to save" : changed.length ? plural(changed.length, "unsaved change") : saved ? "Changes saved" : "No unsaved changes"}</span>
        <div className="ml-auto flex gap-2">
          <Button disabled={!changed.length} onClick={() => setChanges({})}>Cancel</Button>
          <Button variant="primary" disabled={!changed.length || invalid} onClick={save}>Save changes</Button>
        </div>
      </div>
    </>
  );
}
