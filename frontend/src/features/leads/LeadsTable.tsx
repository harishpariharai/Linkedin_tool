import Link from "next/link";
import { AssigneeSelect, Checkbox, Chip, StageChip } from "@/common/components";
import type { Lead } from "@/common/types/lead";
import { formatDay, relativeDay } from "@/common/utils/date";
import { hasDraft, plural } from "@/common/utils/lead";

interface LeadsTableProps {
  leads: Lead[];
  now: Date;
  selected: Set<string>;
  onSelect: (ids: string[], on: boolean) => void;
  onAssign: (lead: Lead, owner: string | null) => void;
}

const COLUMNS = ["Name", "Email", "WhatsApp", "LinkedIn post", "Profile", "AI message", "AI email", "Assigned to", "Status"];
const TD = "border-b border-line-soft p-3 align-top";
const LINK = "text-xs text-brand hover:underline";

function Draft({ lead, title, text }: { lead: Lead; title?: string; text: string }) {
  if (!text) return <span className="text-xs text-muted">No draft yet</span>;
  return (
    <div className="rounded-lg bg-canvas px-2.5 py-2 text-xs leading-normal xl:w-52">
      {title && <div className="mb-0.5 font-semibold">{title}</div>}
      <div className="line-clamp-2">{text}</div>
      <Link href={`/leads/${lead.id}`} className="font-semibold text-brand hover:underline">Review</Link>
    </div>
  );
}

export function LeadsTable({ leads, now, selected, onSelect, onAssign }: LeadsTableProps) {
  const groups = Map.groupBy(leads, (lead) => (lead.addedOn ? formatDay(lead.addedOn) : "No date"));

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-white">
      <table className="stack-table w-full xl:min-w-[1500px] text-[13px]">
        <thead className="bg-canvas text-left text-xs text-muted">
          <tr>
            <th scope="col" className="stack-keep p-3">
              <Checkbox
                label="Select all leads shown"
                checked={leads.length > 0 && leads.every((lead) => selected.has(lead.id))}
                onChange={(on) => onSelect(leads.map((lead) => lead.id), on)}
              >
                <span className="xl:hidden">Select all</span>
              </Checkbox>
            </th>
            {COLUMNS.map((title) => <th key={title} scope="col" className="p-3 font-semibold whitespace-nowrap">{title}</th>)}
          </tr>
        </thead>
        {[...groups].map(([day, rows]) => (
          <tbody key={day}>
            <tr className="stack-heading">
              <td colSpan={COLUMNS.length + 1} className="bg-canvas px-3 py-2 text-xs font-semibold text-body">
                {rows[0].addedOn && relativeDay(rows[0].addedOn, now) !== day && <span className="capitalize">{relativeDay(rows[0].addedOn, now)} · </span>}
                {day} · {plural(rows.length, "lead")}
              </td>
            </tr>
            {rows.map((lead) => (
              <tr key={lead.id}>
                <td className={`${TD} stack-check`}>
                  <Checkbox label={`Select ${lead.name}`} checked={selected.has(lead.id)} onChange={(on) => onSelect([lead.id], on)} />
                </td>
                <td className={`${TD} stack-title min-w-44`}>
                  <Link href={`/leads/${lead.id}`} className="font-semibold hover:underline">{lead.name}</Link>
                  <div className="mt-0.5 text-xs text-muted">{[lead.company, lead.country].filter(Boolean).join(" · ")}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    <Chip tone={lead.source === "auto" ? "brand" : "success"}>{lead.source === "auto" ? "Auto LinkedIn" : "Organic"}</Chip>
                    {lead.tier && <Chip tone={/hot/i.test(lead.tier) ? "danger" : "neutral"}>{lead.tier}</Chip>}
                  </div>
                </td>
                <td data-label="Email" className={TD}>{lead.email || "—"}</td>
                <td data-label="WhatsApp" className={`${TD} whitespace-nowrap`}>{lead.whatsapp || "—"}</td>
                <td data-label="LinkedIn post" className={`${TD} stack-full max-w-64 min-w-60`}>
                  <div className="line-clamp-2 text-xs leading-normal">{lead.postText}</div>
                  {lead.postUrl && <a href={lead.postUrl} target="_blank" rel="noreferrer" className={LINK}>Open post</a>}
                </td>
                <td data-label="Profile" className={TD}>{lead.linkedinUrl ? <a href={lead.linkedinUrl} target="_blank" rel="noreferrer" className={LINK}>LinkedIn</a> : "—"}</td>
                <td data-label="AI message" className={`${TD} stack-full stack-extra`}><Draft lead={lead} text={lead.drafts.firstDm || lead.drafts.linkedinDm} /></td>
                <td data-label="AI email" className={`${TD} stack-full stack-extra`}><Draft lead={lead} title={lead.drafts.emailSubject} text={lead.drafts.emailBody} /></td>
                <td data-label="Assigned to" className={TD}><AssigneeSelect label={`Assign ${lead.name}`} value={lead.owner} onChange={(owner) => onAssign(lead, owner)} /></td>
                <td data-label="Status" className={TD}>{lead.stage === "New" && hasDraft(lead) ? <Chip tone="brand">Draft ready</Chip> : <StageChip stage={lead.stage} />}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
