"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { AssigneeSelect, Button, Card, Chip, PillButton, Select, Textarea } from "@/common/components";
import { CHANNEL_LABELS } from "@/common/constants/channels";
import { useTemplates } from "@/common/hooks/useTemplates";
import type { Channel } from "@/common/types/lead";
import { cn } from "@/common/utils/cn";
import { fillTemplate } from "@/common/utils/drafts";
import { firstName } from "@/common/utils/lead";
import type { InboxItem } from "./InboxView";

const STYLES = [["shorter", "Shorter"], ["formal", "More formal"], ["hinglish", "Hinglish"]] as const;
const HEADING = "mb-1 text-[11px] font-semibold tracking-wide text-muted";

interface ConversationThreadProps {
  item: InboxItem;
  /** Chosen by the user. On phones and tablets the chat only shows when it is. */
  open: boolean;
  onBack: () => void;
  replyBox: RefObject<HTMLTextAreaElement | null>;
  onSend: (channel: Channel, text: string, markDone: boolean) => Promise<boolean>;
  onStar: () => void;
  onDone: () => void;
  onSnooze: (until: string) => void;
  onAssign: (owner: string | null) => void;
}

export function ConversationThread({ item, open, onBack, replyBox, onSend, onStar, onDone, onSnooze, onAssign }: ConversationThreadProps) {
  const [templates] = useTemplates();
  const lastIn = item.messages.findLast((message) => message.kind === "in")?.channel;
  const [view, setView] = useState<Channel | "all">("all");
  const [channel, setChannel] = useState<Channel>(lastIn ?? item.channels[0]);
  const [draft, setDraft] = useState("");
  const [style, setStyle] = useState<"suggested" | (typeof STYLES)[number][0]>("suggested");
  const [sending, setSending] = useState(false);

  const suggestion = item.suggestions[style] ?? item.suggestions.suggested;
  const placeholder = draft.match(/\{\w+\}|\[[^\]\n]+\]/)?.[0];
  const messages = item.messages.filter((message) => view === "all" || message.channel === view);

  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Open at the newest message
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length, view, open]);

  const submit = async (markDone: boolean) => {
    setSending(true);
    if (await onSend(channel, draft.trim(), markDone)) setDraft("");
    setSending(false);
  };

  return (
    <div className={cn("grid min-w-0 items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_290px]", !open && "max-lg:hidden")}>
      <button type="button" className="min-h-10 justify-self-start text-[13px] font-medium text-brand lg:hidden" onClick={onBack}>← All conversations</button>
      <Card aria-label={`Conversation with ${item.name}`} className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line-soft px-4.5 py-3.5">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold">{item.name} <span className="text-[13px] font-normal text-muted">· {item.company}</span></h2>
            <div className="text-xs break-all text-muted">{[item.contact, item.stage].filter(Boolean).join(" · ")}</div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <AssigneeSelect label="Assignee" value={item.owner} onChange={onAssign} />
            <Button aria-pressed={item.starred} className={cn(item.starred && "bg-warning-soft text-warning")} onClick={onStar}>★ {item.starred ? "Starred" : "Star"}</Button>
            {item.snoozed ? <Button onClick={() => onSnooze("")}>Unsnooze</Button> : (
              <Select aria-label="Snooze" className="w-auto" value="" onChange={(event) => onSnooze(event.target.value)}>
                <option value="">Snooze…</option><option>Tomorrow</option><option>Next week</option><option>Next month</option>
              </Select>
            )}
            <Button onClick={onDone}>{item.done ? "Reopen" : "Mark done"}</Button>
            {item.leadId && <Link href={`/leads/${item.leadId}`} className="px-2 text-[13px] font-medium text-brand hover:underline">Open lead</Link>}
          </div>
        </div>

        <div role="group" aria-label="Show channel" className="flex flex-wrap gap-1.5 border-b border-line-soft px-4.5 py-2.5">
          {(["all", ...item.channels] as const).map((key) => (
            <PillButton key={key} active={view === key} count={item.messages.filter((m) => m.kind !== "system" && (key === "all" || m.channel === key)).length} onClick={() => setView(key)}>
              {key === "all" ? "All" : CHANNEL_LABELS[key]}
            </PillButton>
          ))}
        </div>

        <div ref={list} className="flex max-h-[55dvh] flex-col gap-3 overflow-y-auto bg-canvas p-3.5 sm:p-4.5 lg:max-h-[520px]">
          {messages.map((message) =>
            message.kind === "system" ? (
              <div key={message.id} className="max-w-[80%] self-center rounded-[10px] bg-subtle px-2.5 py-1 text-center text-[11px] text-muted">{message.text}</div>
            ) : (
              <div key={message.id} className={cn("max-w-[80%] rounded-xl px-3 py-2.5 text-[13px]", message.kind === "in" ? "self-start border border-line bg-white" : cn("self-end text-white", message.channel === "whatsapp" ? "bg-success" : "bg-brand"))}>
                <div className="mb-1 text-[11px] font-semibold">{message.channel && CHANNEL_LABELS[message.channel]} · {message.meta}</div>
                <div className="whitespace-pre-line">{message.text}</div>
                {message.status && <div className="mt-1.5 text-[11px]">{message.status}</div>}
              </div>
            ),
          )}
          {!messages.length && <div className="p-6 text-center text-[13px] text-muted">No messages here yet.</div>}
        </div>

        {item.doNotContact ? (
          <div className="border-t border-line-soft bg-danger-soft px-4.5 py-3.5 text-[13px] text-danger">{firstName(item.name)} asked not to be contacted. Replies are blocked on every channel.</div>
        ) : (
          <div className="flex flex-col gap-2 border-t border-line-soft px-4.5 py-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted">Reply on</span>
              {item.channels.map((key) => <PillButton key={key} active={channel === key} onClick={() => setChannel(key)}>{CHANNEL_LABELS[key]}</PillButton>)}
              {channel === "whatsapp" && (
                <Chip tone={item.whatsappHoursLeft > 0 ? "success" : "warning"}>
                  {item.whatsappHoursLeft > 0 ? `Window open · ${item.whatsappHoursLeft} h left` : "Window closed · approved template only"}
                </Chip>
              )}
            </div>
            <Textarea ref={replyBox} aria-label="Reply" rows={4} placeholder="Write a reply…" value={draft} onChange={(event) => setDraft(event.target.value)} />
            {placeholder && <p className="text-xs text-warning">Replace {placeholder} with real text before sending.</p>}
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" disabled={!draft.trim() || Boolean(placeholder) || sending} onClick={() => void submit(false)}>Send on {CHANNEL_LABELS[channel]}</Button>
              <Button disabled={!draft.trim() || Boolean(placeholder) || sending} onClick={() => void submit(true)}>Send + mark done</Button>
              <Select
                aria-label="Insert template"
                className="w-auto"
                value=""
                onChange={(event) => {
                  const template = templates.find(({ id }) => id === event.target.value);
                  if (template) setDraft(fillTemplate(template.body, { first_name: firstName(item.name), your_name: item.owner ? firstName(item.owner) : "", company: item.leadId ? item.company : "" }));
                }}
              >
                <option value="">Insert template…</option>
                {templates.filter((template) => template.channel === channel).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </Select>
            </div>
          </div>
        )}
      </Card>

      <Card aria-label="Assistant" className="flex flex-col gap-3.5 p-4 text-[13px]">
        <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Assistant</h2><Chip tone={item.hot ? "danger" : "neutral"}>{item.intent}</Chip></div>
        <div><div className={HEADING}>SUMMARY</div><p>{item.summary}</p></div>
        {!item.doNotContact && (
          <div className="rounded-[10px] bg-brand-soft/50 p-3">
            <div className={HEADING}>SUGGESTED REPLY</div>
            <p className="mb-2.5 whitespace-pre-line">{suggestion}</p>
            <div className="flex flex-wrap gap-1.5">
              <Button variant="primary" className="min-h-9" onClick={() => { setDraft(suggestion); replyBox.current?.focus(); }}>Use this</Button>
              {STYLES.filter(([key]) => item.suggestions[key]).map(([key, label]) => <PillButton key={key} active={style === key} onClick={() => setStyle(style === key ? "suggested" : key)}>{label}</PillButton>)}
            </div>
          </div>
        )}
        <div><div className={HEADING}>NEXT STEP</div><p>{item.next}</p></div>
      </Card>
    </div>
  );
}
