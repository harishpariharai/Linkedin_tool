"use client";

import Link from "next/link";
import { Fragment } from "react";
import { Banner, Card, Chip, InfoRow, PageHeader, Toggle } from "@/common/components";
import { useBrowserState } from "@/common/hooks/useBrowserState";
import { API_CONFIG } from "@/config/api.config";
import { FOLLOW_UP_WAIT_DAYS } from "@/config/app.config";

const STEPS = [
  { title: "Day 0 · First message", approve: true, text: "WhatsApp: approved template · Email: AI draft from the post text" },
  { title: "Follow-up 2 · gentle nudge", approve: true, text: "Same channel as the first message" },
  { title: "Follow-up 3 · add value", approve: false, text: "Case study or a useful tip, not another “just checking in”" },
  { title: "Follow-up 4 · free value", approve: false, text: "One useful tip tied to their post, no ask" },
  { title: "Follow-up 5 · close the loop", approve: false, text: "Email only: “Should I close your file for now?”" },
];
const STOP_RULES = [
  ["stop-on-reply", "Lead replies on WhatsApp, email or LinkedIn"],
  ["stop-on-star", "Lead is starred ★ (switch to manual follow-up)"],
  ["stop-on-optout", "Reply contains “stop”, “not interested”, “unsubscribe”"],
  ["whatsapp-on-bounce", "Email bounces → try WhatsApp only"],
];
const SENDING_RULES = [
  ["human-approval", "AI drafts need human approval"],
  ["spread-sends", "Spread sends randomly inside the window"],
];

export function RulesView() {
  const [rules, setRules, error] = useBrowserState<Record<string, boolean>>("easemyleads.rules.v1", {}, API_CONFIG.settings.rules);
  const toggles = (items: string[][]) =>
    items.map(([id, label]) => (
      <InfoRow key={id} label={label} oneLine><Toggle label={label} checked={rules[id] ?? true} onChange={(on) => setRules({ ...rules, [id]: on })} /></InfoRow>
    ));

  return (
    <>
      <PageHeader title="Automation rules" subtitle="How follow-ups, sending and assignment should work" />
      <Banner tone="warning">Nothing is sent, assigned or alerted automatically yet. That starts when the backend is connected. The follow-up waits below already set the dates in Today&apos;s queue.</Banner>
      {error && <Banner tone="danger">{error}</Banner>}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-baseline justify-between gap-2"><h2 className="font-semibold">Follow-up sequence</h2><Link href="/rules/sequence" className="text-[13px] text-brand hover:underline">See all 5 messages</Link></div>
          {STEPS.map((step, index) => (
            <Fragment key={step.title}>
              <div className="flex flex-col gap-1 rounded-[10px] border border-line p-3 text-[13px]">
                <div className="flex items-center justify-between gap-2"><b>{step.title}</b><Chip tone={step.approve ? "brand" : "success"}>{step.approve ? "Human approves" : "Auto-send"}</Chip></div>
                <span className="text-muted">{step.text}</span>
              </div>
              <div className="ml-4 border-l-2 border-line py-2 pl-3 text-xs text-muted">wait <b>{FOLLOW_UP_WAIT_DAYS[index]} days</b> · if no reply</div>
            </Fragment>
          ))}
          <div className="rounded-[10px] border border-dashed border-control bg-canvas p-3 text-[13px]"><b>Move to Cold / Nurture</b><div className="text-muted">1 value message a month by email · any reply brings the lead back to “Replied”</div></div>
        </Card>
        <div className="flex flex-col gap-4">
          <Card><h2 className="mb-2 font-semibold">Stop the sequence when</h2>{toggles(STOP_RULES)}</Card>
          <Card>
            <h2 className="mb-2 font-semibold">Sending guardrails</h2>
            <InfoRow label="Send window">10:00 – 19:00 IST, Mon–Sat</InfoRow>
            <InfoRow label="Max WhatsApp messages / number / day">Not set</InfoRow>
            <InfoRow label="Max emails / inbox / day">Not set</InfoRow>
            {toggles(SENDING_RULES)}
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold">Assignment</h2>
            <InfoRow label="New Auto LinkedIn leads">Round robin across the team</InfoRow>
            <InfoRow label="New Organic leads">Whoever added it</InfoRow>
            <InfoRow label="Unassigned for 2 hours">Alert the team lead</InfoRow>
            <InfoRow label="Reply not answered in 1 hour">Alert owner + team lead</InfoRow>
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold">Import &amp; sync</h2>
            <InfoRow label="Auto LinkedIn sheet">On page load and Sync now</InfoRow>
            <InfoRow label="Organic leads">CSV import or Add lead</InfoRow>
          </Card>
        </div>
      </div>
    </>
  );
}
