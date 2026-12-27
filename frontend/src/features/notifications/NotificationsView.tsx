"use client";

import Link from "next/link";
import { Banner, Button, Card, Checkbox, Chip, EmptyState, LeadsGate, PageHeader } from "@/common/components";
import { useBrowserState } from "@/common/hooks/useBrowserState";
import { cn } from "@/common/utils/cn";
import { API_CONFIG } from "@/config/api.config";
import { buildAlerts, type Alert } from "./alerts";

const CHANNELS = ["Bell in tool", "Phone / desktop push", "WhatsApp to teammate", "Daily digest"];

type EventRow = [event: string, note: string, who: string, defaults: boolean[], when: string];
const EVENTS: EventRow[] = [
  ["Hot reply", "Buying intent: price, meeting, “send proposal”", "Owner", [true, true, true, true], "Instant"],
  ["Any other reply", "Questions, “later”, out-of-office", "Owner", [true, true, false, true], "Instant"],
  ["Reply not answered", "Past the 1-hour reply target", "Owner → team lead", [true, true, true, false], "At 30 / 60 min"],
  ["Promise due", "“I’ll send by Monday” in a chat", "Owner", [true, true, false, true], "Morning of due day"],
  ["Drafts ready to approve", "FU1–FU2 drafts waiting", "Owner", [true, false, false, true], "Batched 10:00 & 15:00"],
  ["New leads assigned", "From sheet sync or manual add", "Owner", [true, false, false, true], "Hourly summary"],
  ["Opt-out / angry reply", "Removed from all sequences", "Owner + team lead", [true, true, false, true], "Instant"],
  ["Lead starred or won", "Prospect ★ or Client", "Whole team", [true, false, false, true], "Instant (bell only)"],
  ["Inbox paused / WhatsApp quality drop", "Deliverability risk", "Admins", [true, true, true, true], "Instant"],
  ["Sheet sync failed", "Two failed runs in a row", "Admins", [true, true, false, false], "After 2nd failure"],
  ["Weekly report", "Reply rate by template, inbox, teammate", "Admins + team", [false, false, false, false], "Monday 9:30 email"],
];
const NOTES = [
  ["Escalation (hot reply)", "0 min: owner, push + bell. 30 min: owner, WhatsApp. 60 min: team lead can reassign. 2 h: red for everyone."],
  ["Quiet hours", "20:00 – 09:00 and Sundays: no push and no WhatsApp pings. Hot replies wait in the bell."],
  ["Never notify for", "Each automatic follow-up sent, email opens, or a successful sheet sync."],
];

export function NotificationsView() {
  const [settings, setSettings, error] = useBrowserState<Record<string, boolean[]>>("easemyleads.notifications.v1", {}, API_CONFIG.settings.notifications);
  return (
    <>
      <PageHeader title="Notifications" subtitle="Interrupt a person only when something needs them now. Everything else waits in the queue or the daily digest." />
      <LeadsGate>{(leads, now) => <AlertList alerts={buildAlerts(leads, now)} />}</LeadsGate>
      {error && <Banner tone="danger">{error}</Banner>}
      <Card className="overflow-x-auto p-0">
        <div className="p-4">
          <h2 className="font-semibold">Who gets told what, and where</h2>
          <p className="mt-1 text-xs text-muted">Your choices are saved, but push, WhatsApp and digest messages only start once the backend is connected.</p>
        </div>
        <table className="stack-table w-full xl:min-w-[900px] text-[13px]">
          <thead className="bg-canvas text-left text-xs text-muted"><tr>{["Event", "Who", ...CHANNELS, "When"].map((title) => <th key={title} scope="col" className="p-3 font-semibold">{title}</th>)}</tr></thead>
          <tbody>
            {EVENTS.map(([event, note, who, defaults, when]) => {
              const values = settings[event] ?? defaults;
              return (
                <tr key={event} className="border-t border-line-soft [&>td]:p-3">
                  <td className="stack-title"><b>{event}</b><div className="text-xs text-muted">{note}</div></td>
                  <td data-label="Who">{who}</td>
                  {CHANNELS.map((channel, index) => <td key={channel} data-label={channel}><Checkbox label={`${event}: ${channel}`} checked={values[index]} onChange={(on) => setSettings({ ...settings, [event]: values.with(index, on) })} /></td>)}
                  <td data-label="When">{when}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="grid gap-3 border-t border-line-soft p-4 md:grid-cols-3">{NOTES.map(([title, text]) => <div key={title} className="rounded-[10px] bg-canvas p-3 text-xs"><b>{title}</b><p className="mt-1 text-body">{text}</p></div>)}</div>
      </Card>
    </>
  );
}

function AlertList({ alerts }: { alerts: Alert[] }) {
  const [read, setRead] = useBrowserState<string[]>("easemyleads.read.v1", []);
  const groups = [["NEEDS YOU NOW", alerts.filter((alert) => alert.urgent)], ["TODAY", alerts.filter((alert) => !alert.urgent)]] as const;
  // Alerts that are gone are dropped from the saved list, so it does not grow forever.
  const markRead = (ids: string[]) => setRead(alerts.map((alert) => alert.id).filter((id) => read.includes(id) || ids.includes(id)));

  return (
    <Card aria-label="Notification centre" className="p-0">
      <div className="flex items-center justify-between gap-2 border-b border-line-soft p-4">
        <h2 className="font-semibold">Now · {alerts.filter((alert) => !read.includes(alert.id)).length} unread</h2>
        <Button disabled={alerts.every((alert) => read.includes(alert.id))} onClick={() => markRead(alerts.map((alert) => alert.id))}>Mark all read</Button>
      </div>
      {groups.map(([title, items]) => items.length > 0 && (
        <div key={title}>
          <div className="px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted">{title}</div>
          {items.map((alert) => (
            <Link key={alert.id} href={alert.href} onClick={() => markRead([alert.id])} className={cn("flex items-start gap-3 px-4 py-3 text-[13px] hover:bg-canvas", read.includes(alert.id) && "opacity-60")}>
              <Chip tone={alert.tone}>{alert.tag}</Chip>
              <span className="min-w-0"><b>{alert.title}</b> <span className="text-muted">{alert.text}</span></span>
            </Link>
          ))}
        </div>
      ))}
      {!alerts.length && <EmptyState title="Nothing needs you right now" />}
    </Card>
  );
}
