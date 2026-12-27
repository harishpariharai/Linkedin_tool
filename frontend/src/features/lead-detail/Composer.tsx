"use client";

import { useState } from "react";
import { Banner, Button, Card, Chip, Field, Input, PillButton, Select, Textarea } from "@/common/components";
import { CHANNEL_LABELS, CHANNELS } from "@/common/constants/channels";
import { useTemplates } from "@/common/hooks/useTemplates";
import type { Channel, Lead } from "@/common/types/lead";
import { cn } from "@/common/utils/cn";
import { formatDateTime } from "@/common/utils/date";
import { buildDraft, fillTemplate, templateValues, TONES, type Tone } from "@/common/utils/drafts";
import { firstName, messagesOf, sentMessagePatch } from "@/common/utils/lead";
import { SENDING_INBOXES } from "@/config/app.config";
import { messageService } from "@/services/messageService";
import { useLeads } from "@/store/LeadsProvider";

export function Composer({ lead }: { lead: Lead }) {
  const { updateLeads } = useLeads();
  const [templates, setTemplates] = useTemplates();
  const [channel, setChannel] = useState<Channel>(lead.whatsapp ? "whatsapp" : lead.email ? "email" : "linkedin");
  const [tone, setTone] = useState<Tone>("short");
  const [variant, setVariant] = useState(0);
  const [edited, setEdited] = useState<string | null>(null);
  const [subject, setSubject] = useState(lead.drafts.emailSubject);
  const [from, setFrom] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [savingAs, setSavingAs] = useState<string | null>(null);
  const [notice, setNotice] = useState({ tone: "success" as "success" | "danger", text: "" });
  const [sending, setSending] = useState(false);

  const live = messageService.canSend();
  const draft = buildDraft(lead, channel, tone, variant);
  const text = edited ?? draft.text;
  const history = messagesOf(lead).filter((message) => message.channel === channel);
  const recipient = { whatsapp: lead.whatsapp, email: lead.email, linkedin: lead.linkedinUrl || lead.postUrl }[channel];
  const options = templates.filter((template) => template.channel === channel);
  const placeholder = `${channel === "email" ? subject : ""} ${text}`.match(/\{\w+\}|\[[^\]\n]+\]/)?.[0];
  const blocker =
    !recipient ? `Add ${channel === "email" ? "an email address" : channel === "whatsapp" ? "a WhatsApp number" : "a LinkedIn profile"} under Contact & source and save.`
    : channel === "email" && live && !from ? "Choose an inbox under Send from."
    : channel === "email" && !subject.trim() ? "Add a subject."
    : !text.trim() ? "Write a message first."
    : placeholder ? `Replace ${placeholder} with real text.`
    : "";

  const reset = (change: () => void) => {
    change();
    setEdited(null);
    setTemplateName("");
    setNotice({ tone: "success", text: "" });
  };

  const send = async () => {
    setSending(true);
    try {
      await messageService.send({ leadId: lead.id, channel, from, subject: channel === "email" ? subject : "", text });
      const title = channel === "email" ? `Email: ${subject}` : `${CHANNEL_LABELS[channel]} message`;
      await updateLeads([lead.id], (current) => sentMessagePatch(current, channel, text, title));
      setEdited(null);
      setTemplateName("");
      setVariant(0);
      setNotice({ tone: "success", text: live ? `Sent on ${CHANNEL_LABELS[channel]}.` : "Recorded as sent. The follow-up is now scheduled." });
    } catch (cause) {
      setNotice({ tone: "danger", text: cause instanceof Error ? cause.message : "Could not send the message." });
    } finally {
      setSending(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice({ tone: "success", text: "Message copied." });
    } catch {
      setNotice({ tone: "danger", text: "The browser blocked copying. Select the text and copy it by hand." });
    }
  };

  const saveTemplate = () => {
    const name = savingAs?.trim() ?? "";
    if (!name || templates.some((template) => template.name.toLowerCase() === name.toLowerCase())) {
      setNotice({ tone: "danger", text: name ? `A template called “${name}” already exists.` : "Give the template a name." });
      return;
    }
    const generic = (value: string) => value.replaceAll(firstName(lead.name), "{first_name}");
    setTemplates([{ id: `t${Date.now()}`, name, channel, tags: [], subject: channel === "email" ? generic(subject) : "", body: generic(text) }, ...templates]);
    setSavingAs(null);
    setNotice({ tone: "success", text: `Template “${name}” saved.` });
  };

  return (
    <Card className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold">Write next message</h2>
        <Chip tone="brand">Draft · needs approval</Chip>
      </div>
      <div role="group" aria-label="Channel" className="flex flex-wrap gap-1.5">
        {CHANNELS.map((key) => <PillButton key={key} active={channel === key} onClick={() => reset(() => { setChannel(key); setVariant(0); })}>{CHANNEL_LABELS[key]}</PillButton>)}
      </div>
      {recipient && <div className="text-xs break-all"><span className="text-muted">To:</span> <b>{recipient}</b></div>}

      <div className="text-xs font-semibold">Conversation on {CHANNEL_LABELS[channel]}</div>
      <div className="flex max-h-64 flex-col gap-2 overflow-y-auto rounded-[10px] border border-line-soft bg-canvas p-2.5">
        {history.map((message) => (
          <div key={message.id} className={cn("max-w-[88%] rounded-[10px] px-3 py-2 text-[13px]", message.direction === "out" ? "self-end bg-brand-soft" : "self-start border border-line bg-white")}>
            <div className="whitespace-pre-line">{message.text}</div>
            <div className="mt-1 text-[11px] text-muted">{message.direction === "out" ? "You" : firstName(lead.name)} · {formatDateTime(message.at)}</div>
          </div>
        ))}
        {!history.length && <div className="p-3 text-center text-xs text-muted">No messages yet. This will be the first one.</div>}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted">Tone:</span>
        {(Object.keys(TONES) as Tone[]).map((key) => <PillButton key={key} active={tone === key} onClick={() => reset(() => { setTone(key); setVariant(0); })}>{TONES[key]}</PillButton>)}
      </div>
      <Field label="Use template">
        <Select
          value={templateName}
          onChange={(event) => {
            const template = options.find(({ name }) => name === event.target.value);
            setTemplateName(event.target.value);
            setEdited(template ? fillTemplate(template.body, templateValues(lead)) : null);
            if (template?.subject) setSubject(fillTemplate(template.subject, templateValues(lead)));
          }}
        >
          <option value="">Choose a template…</option>
          {options.map(({ id, name }) => <option key={id}>{name}</option>)}
        </Select>
      </Field>
      {channel === "email" && (
        <>
          {live && (
            <Field label="Send from">
              <Select value={from} onChange={(event) => setFrom(event.target.value)}>
                <option value="">Choose an inbox…</option>
                {SENDING_INBOXES.map((inbox) => <option key={inbox}>{inbox}</option>)}
              </Select>
            </Field>
          )}
          <Field label="Subject"><Input value={subject} onChange={(event) => setSubject(event.target.value)} /></Field>
        </>
      )}
      <Field label="Message"><Textarea rows={9} value={text} onChange={(event) => setEdited(event.target.value)} /></Field>
      <p className="text-xs text-muted">
        {templateName ? `From template “${templateName}”.` : draft.fromSheet ? "AI draft from your Google Sheet." : "Starter text. Edit it before sending."}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" disabled={Boolean(blocker) || sending} onClick={() => void send()}>{sending ? "Sending…" : live ? "Approve & send" : "Mark as sent"}</Button>
        <Button onClick={() => void copy()} disabled={!text.trim()}>Copy</Button>
        <Button onClick={() => reset(() => setVariant(variant + 1))}>Another version</Button>
        <Button onClick={() => setSavingAs("")}>Save as template</Button>
      </div>
      {savingAs !== null && (
        <div className="flex items-end gap-2 rounded-[10px] bg-canvas p-3">
          <div className="flex-1"><Field label="Template name"><Input value={savingAs} onChange={(event) => setSavingAs(event.target.value)} /></Field></div>
          <Button variant="primary" onClick={saveTemplate}>Save</Button>
          <Button onClick={() => setSavingAs(null)}>Cancel</Button>
        </div>
      )}
      {blocker && <p className="text-xs text-warning">{blocker}</p>}
      {!live && <p className="text-xs text-muted">Sending is not connected yet: copy the message, send it yourself, then mark it as sent.</p>}
      {notice.text && <Banner tone={notice.tone}>{notice.text}</Banner>}
    </Card>
  );
}
