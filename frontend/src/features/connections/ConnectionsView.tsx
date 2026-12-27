"use client";

import Link from "next/link";
import { Banner, Card, Chip, InfoRow, PageHeader, SampleNote, type ChipTone } from "@/common/components";
import { useBrowserState } from "@/common/hooks/useBrowserState";
import type { EmailInbox } from "@/common/types/connections";
import { cn } from "@/common/utils/cn";
import { API_CONFIG } from "@/config/api.config";
import { SAMPLE_CONNECTIONS } from "@/mocks/connections";

const FLOW = [
  ["Lead replies", "On email, to any inbox, or on WhatsApp."],
  ["The tool hears it", "Email and WhatsApp APIs pass the message on."],
  ["Matched to the lead", "By email address, phone number or email thread."],
  ["AI reads it", "Tags intent, writes a summary, drafts an answer, stops the sequence."],
  ["Owner is told", "Shows at the top of the Inbox; hot replies also ping the owner."],
];
const PROTECTION = [
  ["New lead gets", "Next healthy inbox (round robin)"],
  ["Follow-ups FU2–FU5", "Same inbox, same thread"],
  ["Cap per inbox per day", "35 cold + unlimited replies"],
  ["New inbox", "Warm up 14–21 days, then ramp 10 → 35/day"],
  ["Auto-pause an inbox if", "Bounce > 3% or spam placement > 20%"],
  ["Paused inbox's leads", "Wait, never switch inbox mid-thread"],
  ["Verify email before first send", "On"],
  ["Unsubscribe line in every email", "On"],
];
const STATUS_TONES: Record<EmailInbox["status"], ChipTone> = { Sending: "success", "Warming up": "brand", "Auto-paused": "danger" };
const rate = (value: number | null) => (value === null ? "—" : `${value}%`);
const COLUMNS = ["Inbox", "Status", "Health", "Sent today / cap", "Open rate (7d)", "Reply rate (7d)", "Bounce (7d)", "Placement test"];

export function ConnectionsView() {
  const path = API_CONFIG.connections.list;
  const [{ inboxes, domains, whatsapp, whatsappTemplates }, , error] = useBrowserState("easemyleads.connections.v1", SAMPLE_CONNECTIONS, path);
  const count = (status: EmailInbox["status"]) => inboxes.filter((inbox) => inbox.status === status).length;

  return (
    <>
      <PageHeader title="Email & WhatsApp" subtitle="Where messages go out from, and how replies come back in" />
      {!path && <SampleNote>No email inbox or WhatsApp number is connected yet. This page shows example figures of what you will see.</SampleNote>}
      {error && <Banner tone="danger">{error}</Banner>}
      <ol aria-label="How a reply reaches the tool" className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        {FLOW.map(([title, text], index) => <li key={title} className="flex flex-col gap-1 rounded-[10px] border border-line bg-white px-3.5 py-3 text-xs"><b>{index + 1} · {title}</b><span className="text-body">{text}</span></li>)}
      </ol>
      <Card className="overflow-x-auto p-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 p-4">
          <h2 className="font-semibold">Email inboxes · {inboxes.length}</h2>
          <span className="text-[13px]">{count("Sending")} sending · {count("Warming up")} warming up · {count("Auto-paused")} auto-paused</span>
        </div>
        <table className="stack-table w-full xl:min-w-[1000px] text-[13px] whitespace-nowrap">
          <thead className="bg-canvas text-left text-xs text-muted"><tr>{COLUMNS.map((title) => <th key={title} scope="col" className="p-3 font-semibold">{title}</th>)}</tr></thead>
          <tbody>
            {inboxes.map((inbox) => (
              <tr key={inbox.address} className="border-t border-line-soft [&>td]:p-3">
                <td className="stack-title font-semibold">{inbox.address}</td>
                <td data-label="Status"><Chip tone={STATUS_TONES[inbox.status]}>{inbox.status}</Chip></td>
                <td data-label="Health">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line-soft"><span className={cn("block h-full", inbox.health >= 85 ? "bg-success" : inbox.health >= 70 ? "bg-warning" : "bg-danger")} style={{ width: `${inbox.health}%` }} /></span>
                    {inbox.health}
                  </span>
                </td>
                <td data-label="Sent today / cap">{inbox.sentToday} / {inbox.dailyCap}</td>
                <td data-label="Open rate (7d)">{rate(inbox.openRate)}</td>
                <td data-label="Reply rate (7d)">{rate(inbox.replyRate)}</td>
                <td data-label="Bounce (7d)" className={cn(inbox.bounceRate > 3 ? "font-semibold text-danger" : inbox.bounceRate > 2 && "font-semibold text-warning")}>{rate(inbox.bounceRate)}</td>
                <td data-label="Placement test">{inbox.placement}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card><h2 className="mb-2 font-semibold">Rotation &amp; protection rules</h2>{PROTECTION.map(([label, value]) => <InfoRow key={label} label={label}>{value}</InfoRow>)}</Card>
        <Card>
          <h2 className="mb-2 font-semibold">Sending domains</h2>
          {domains.map((domain) => (
            <InfoRow key={domain.name} label={<><b>{domain.name}</b> · {inboxes.filter((inbox) => inbox.domain === domain.name).length} inboxes</>}>
              {([["SPF", domain.spf], ["DKIM", domain.dkim], ["DMARC", domain.dmarc]] as const).map(([name, ok]) => <span key={name} className={cn("ml-2", !ok && "text-danger")}>{name} {ok ? "✓" : "missing"}</span>)}
            </InfoRow>
          ))}
          <p className="mt-2 text-xs text-muted">Keep your main company domain out of cold email, so a spam problem never touches client email.</p>
        </Card>
        <Card>
          <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">WhatsApp</h2><Chip tone={whatsapp.connected ? "success" : "neutral"}>{whatsapp.connected ? "Connected" : "Not connected"}</Chip></div>
          <InfoRow label="Number">{whatsapp.number}</InfoRow>
          <InfoRow label="Connected through">{whatsapp.provider}</InfoRow>
          <InfoRow label="Quality rating">{whatsapp.quality}</InfoRow>
          <InfoRow label="Used today">{whatsapp.usedToday}</InfoRow>
        </Card>
        <Card>
          <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">WhatsApp templates</h2><Link href="/templates" className="text-[13px] text-brand hover:underline">Open templates</Link></div>
          {whatsappTemplates.map((template) => <InfoRow key={template.name} label={<><b>{template.name}</b>{template.step && ` · ${template.step}`}</>}><Chip tone={template.status === "Approved" ? "success" : "warning"}>{template.status}</Chip></InfoRow>)}
          <p className="mt-2 text-xs text-muted">More than 24 hours after the lead&apos;s last message, only approved templates can be sent.</p>
        </Card>
      </div>
    </>
  );
}
