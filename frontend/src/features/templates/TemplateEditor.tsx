"use client";

import { useRef, useState } from "react";
import { Banner, Button, Field, Input, PillButton, Textarea } from "@/common/components";
import { CHANNEL_LABELS, CHANNELS } from "@/common/constants/channels";
import type { MessageTemplate } from "@/common/types/template";
import { fillTemplate } from "@/common/utils/drafts";
import { PURPOSES } from "@/services/templateAiService";
import { validateTemplate } from "./validateTemplate";

const VARIABLES = ["first_name", "company", "post_topic", "your_name"];
const SAMPLE = { first_name: "Aman", company: "GlowCo", post_topic: "scaling Meta ads", your_name: "Harish" };
const TAGS = [...PURPOSES, "Final follow-up"];

interface TemplateEditorProps {
  template: MessageTemplate;
  all: MessageTemplate[];
  isNew: boolean;
  onDirty: (dirty: boolean) => void;
  onSave: (template: MessageTemplate) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCancel: () => void;
}

export function TemplateEditor({ template, all, isNew, onDirty, onSave, onDuplicate, onDelete, onCancel }: TemplateEditorProps) {
  const [form, setForm] = useState(template);
  const [newTag, setNewTag] = useState("");
  const [tried, setTried] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);
  const errors = validateTemplate(form, all);
  const changed = isNew || JSON.stringify(form) !== JSON.stringify(template);
  const shown = (error: string) => (tried && error ? error : undefined);

  const edit = (patch: Partial<MessageTemplate>) => {
    setForm({ ...form, ...patch });
    onDirty(true);
  };
  const toggleTag = (tag: string) => edit({ tags: form.tags.includes(tag) ? form.tags.filter((other) => other !== tag) : [...form.tags, tag] });
  const addTag = () => {
    const tag = newTag.trim();
    if (tag && !form.tags.some((other) => other.toLowerCase() === tag.toLowerCase())) edit({ tags: [...form.tags, tag] });
    setNewTag("");
  };
  const insert = (name: string) => {
    const at = body.current?.selectionStart ?? form.body.length;
    const end = body.current?.selectionEnd ?? at;
    edit({ body: `${form.body.slice(0, at)}{${name}}${form.body.slice(end)}` });
    body.current?.focus();
  };
  const save = () => {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    onSave({ ...form, name: form.name.trim(), subject: form.channel === "email" ? form.subject.trim() : "" });
  };

  return (
    <div className="flex flex-col gap-3.5">
      <h2 className="font-semibold">{isNew ? "New template" : "Edit template"}</h2>
      <Field label="Template name" error={shown(errors.name)}><Input value={form.name} placeholder="e.g. First message — Meta ads audit" aria-invalid={Boolean(shown(errors.name))} onChange={(event) => edit({ name: event.target.value })} /></Field>
      <div role="group" aria-label="Channel" className="flex flex-wrap gap-1.5">
        {CHANNELS.map((channel) => <PillButton key={channel} active={form.channel === channel} onClick={() => edit({ channel })}>{CHANNEL_LABELS[channel]}</PillButton>)}
      </div>
      <div role="group" aria-label="Tags" className="flex flex-wrap gap-1.5">
        {[...new Set([...TAGS, ...form.tags])].map((tag) => <PillButton key={tag} active={form.tags.includes(tag)} onClick={() => toggleTag(tag)}>{tag}</PillButton>)}
      </div>
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); addTag(); }}>
        <Input aria-label="New tag" placeholder="Add your own tag, e.g. Diwali" value={newTag} onChange={(event) => setNewTag(event.target.value)} />
        <Button type="submit" className="shrink-0">Add tag</Button>
      </form>
      {form.channel === "email" && <Field label="Subject" error={shown(errors.subject)}><Input value={form.subject} aria-invalid={Boolean(shown(errors.subject))} onChange={(event) => edit({ subject: event.target.value })} /></Field>}
      <Field label="Message" error={shown(errors.body)}><Textarea ref={body} rows={8} value={form.body} aria-invalid={Boolean(shown(errors.body))} onChange={(event) => edit({ body: event.target.value })} /></Field>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        Insert:
        {VARIABLES.map((name) => <Button key={name} className="min-h-8 px-2 text-xs" onClick={() => insert(name)}>{`{${name}}`}</Button>)}
        <span className="ml-auto">{form.body.length.toLocaleString("en-IN")} characters</span>
      </div>
      <div className="rounded-[10px] bg-canvas p-3 text-[13px]">
        <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted">PREVIEW · SAMPLE LEAD</div>
        {form.channel === "email" && <div className="mb-1 font-semibold">{fillTemplate(form.subject, SAMPLE)}</div>}
        <div className="whitespace-pre-line">{fillTemplate(form.body, SAMPLE)}</div>
      </div>
      {form.channel === "whatsapp" && <p className="text-xs text-muted">WhatsApp has to approve a template before you can use it for a first message, or more than 24 hours after the lead&apos;s last message.</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" disabled={!changed} onClick={save}>{isNew ? "Save template" : "Save changes"}</Button>
        <Button onClick={onCancel}>Cancel</Button>
        {!isNew && <Button onClick={onDuplicate}>Duplicate</Button>}
        {!isNew && <Button variant="danger" onClick={() => setConfirming(true)}>Delete</Button>}
      </div>
      {confirming && (
        <Banner tone="danger" action={<><Button variant="danger" onClick={onDelete}>Delete</Button><Button onClick={() => setConfirming(false)}>Keep</Button></>}>
          Delete “{template.name}”? This can&apos;t be undone.
        </Banner>
      )}
    </div>
  );
}
