"use client";

import { useState } from "react";
import { Banner, Button, Card, Chip, EmptyState, Input, PageHeader, PillButton, Select, type ChipTone } from "@/common/components";
import { CHANNEL_LABELS, CHANNELS } from "@/common/constants/channels";
import { useTemplates } from "@/common/hooks/useTemplates";
import { useScrollToPanel } from "@/common/hooks/useScrollToPanel";
import type { Channel } from "@/common/types/lead";
import type { MessageTemplate } from "@/common/types/template";
import { cn } from "@/common/utils/cn";
import { AiGenerator } from "./AiGenerator";
import { TemplateEditor } from "./TemplateEditor";

const TONES: Record<Channel, ChipTone> = { whatsapp: "success", email: "brand", linkedin: "neutral" };

type Panel = { mode: "empty" } | { mode: "ai" } | { mode: "edit"; template: MessageTemplate; isNew: boolean };

const blank = (fields: Partial<MessageTemplate> = {}): MessageTemplate => ({
  id: `t${Date.now()}`, name: "", channel: "whatsapp", tags: [], subject: "", body: "", ...fields,
});

export function TemplatesView() {
  const [templates, setTemplates, saveError] = useTemplates();
  const [panel, setPanel] = useState<Panel>({ mode: "empty" });
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState("all");
  const [tag, setTag] = useState("");

  const query = search.trim().toLowerCase();
  const found = templates.filter(
    (template) => (channel === "all" || template.channel === channel) && (!query || `${template.name} ${template.subject} ${template.body}`.toLowerCase().includes(query)),
  );
  const tags = [...new Set(templates.flatMap((template) => template.tags))];
  const activeTag = tags.includes(tag) ? tag : "";
  const shown = found.filter((template) => !activeTag || template.tags.includes(activeTag));

  const open = (next: Panel) => {
    if (dirty && !window.confirm("Leave this template without saving your changes?")) return;
    setDirty(false);
    setNotice("");
    setPanel(next);
  };
  const finish = (next: MessageTemplate[], message: string) => {
    setTemplates(next);
    setDirty(false);
    setPanel({ mode: "empty" });
    setNotice(message);
  };
  // Phones and tablets show the list or the editor. Wide screens show both.
  const editing = panel.mode !== "empty";
  const place = useScrollToPanel<HTMLDivElement>(panel.mode === "edit" ? panel.template.id : panel.mode);
  const listOnly = editing && "max-lg:hidden";
  const actions = (
    <>
      <Button variant="ai" onClick={() => open({ mode: "ai" })}>✦ Generate with AI</Button>
      <Button variant="primary" onClick={() => open({ mode: "edit", template: blank(), isNew: true })}>+ New template</Button>
    </>
  );

  return (
    <>
      <PageHeader title="Templates & AI" subtitle="Reusable messages for WhatsApp, Email and LinkedIn" actions={actions} />
      {saveError && <Banner tone="danger">{saveError}</Banner>}
      <div ref={place} className="flex scroll-mt-18 flex-col gap-5">
      {notice && <Banner tone="success" action={<Button onClick={() => setNotice("")}>Dismiss</Button>}>{notice}</Banner>}
      <div className={cn("flex flex-wrap gap-2", listOnly)}>
        <Input type="search" aria-label="Search templates" placeholder="Search by name or text…" className="w-auto flex-[1_1_260px]" value={search} onChange={(event) => setSearch(event.target.value)} />
        <Select aria-label="Channel" className="w-auto" value={channel} onChange={(event) => setChannel(event.target.value)}>
          <option value="all">Channel: All</option>
          {CHANNELS.map((key) => <option key={key} value={key}>{CHANNEL_LABELS[key]}</option>)}
        </Select>
      </div>
      <div role="group" aria-label="Filter by tag" className={cn("flex flex-wrap gap-1.5", listOnly)}>
        {["", ...tags].map((key) => <PillButton key={key} active={activeTag === key} count={found.filter((template) => !key || template.tags.includes(key)).length} onClick={() => setTag(key)}>{key || "All"}</PillButton>)}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card aria-label="Templates" className={cn("overflow-hidden p-0", listOnly)}>
          {shown.map((template) => {
            const selected = panel.mode === "edit" && panel.template.id === template.id;
            return (
              <button key={template.id} type="button" aria-pressed={selected} onClick={() => open({ mode: "edit", template, isNew: false })} className={cn("flex w-full flex-col gap-1.5 border-b border-line-soft px-4 py-3.5 text-left", selected ? "bg-brand-soft/60" : "hover:bg-canvas")}>
                <span className="text-sm font-semibold">{template.name}</span>
                <span className="flex flex-wrap gap-1">
                  <Chip tone={TONES[template.channel]}>{CHANNEL_LABELS[template.channel]}</Chip>
                  {template.tags.map((name) => <Chip key={name}>{name}</Chip>)}
                </span>
                <span className="line-clamp-2 text-xs text-muted">{template.subject && `${template.subject} — `}{template.body}</span>
              </button>
            );
          })}
          {!shown.length && <EmptyState title="No templates match">Try another tag or channel, or create one.</EmptyState>}
        </Card>

        <Card aria-label="Template editor" className={cn(!editing && "max-lg:hidden")}>
          {panel.mode === "empty" && (
            <div className="flex flex-col gap-3">
              <h2 className="font-semibold">Pick a template to edit</h2>
              <p className="text-[13px] text-muted">Click any template to change its text or tags. Or start a new one, from scratch or with AI.</p>
            </div>
          )}
          {panel.mode === "ai" && (
            <AiGenerator
              onCancel={() => open({ mode: "empty" })}
              onUse={(option, request) => {
                setPanel({ mode: "edit", isNew: true, template: blank({ channel: request.channel, tags: [request.purpose], subject: option.subject, body: option.body }) });
                setDirty(true);
              }}
            />
          )}
          {panel.mode === "edit" && (
            <TemplateEditor
              key={panel.template.id}
              template={panel.template}
              isNew={panel.isNew}
              all={templates}
              onDirty={setDirty}
              onCancel={() => open({ mode: "empty" })}
              onSave={(saved) => finish(panel.isNew ? [saved, ...templates] : templates.map((item) => (item.id === saved.id ? saved : item)), `“${saved.name}” saved.`)}
              onDuplicate={() => open({ mode: "edit", isNew: true, template: { ...panel.template, id: blank().id, name: `${panel.template.name} (copy)` } })}
              onDelete={() => finish(templates.filter((item) => item.id !== panel.template.id), `“${panel.template.name}” deleted.`)}
            />
          )}
        </Card>
      </div>
      </div>
    </>
  );
}
