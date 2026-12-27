"use client";

import { useEffect, useRef, useState } from "react";
import { Banner, Card, EmptyState, Input, LeadsGate, PageHeader, PillButton, SampleNote } from "@/common/components";
import { CHANNEL_LABELS } from "@/common/constants/channels";
import type { Conversation } from "@/common/types/conversation";
import type { Channel, Lead } from "@/common/types/lead";
import { cn } from "@/common/utils/cn";
import { sentMessagePatch, stagePatch } from "@/common/utils/lead";
import { conversationService } from "@/services/conversationService";
import { messageService } from "@/services/messageService";
import { useScrollToPanel } from "@/common/hooks/useScrollToPanel";
import { useLeads } from "@/store/LeadsProvider";
import { ConversationThread } from "./ConversationThread";
import { leadConversation } from "./leadConversation";

/** Changes made in the inbox during this visit. */
export interface LocalChanges {
  done?: boolean;
  snoozed?: string;
  starred?: boolean;
  owner?: string | null;
  sent?: Conversation["messages"];
}

export type InboxItem = Conversation & { done: boolean; snoozed: string; starred: boolean };

const FILTERS: [key: string, label: string, keep: (item: InboxItem) => boolean][] = [
  ["reply", "Needs reply", (item) => item.needsReply && !item.done && !item.snoozed && !item.doNotContact],
  ["hot", "Hot", (item) => item.hot && !item.done],
  ["star", "Starred", (item) => item.starred],
  ["snoozed", "Snoozed", (item) => item.snoozed !== ""],
  ["done", "Done", (item) => item.done],
  ["all", "All", () => true],
  ["whatsapp", "WhatsApp", (item) => item.channels.includes("whatsapp")],
  ["email", "Email", (item) => item.channels.includes("email")],
];

export function InboxView() {
  const [loaded, setLoaded] = useState<Conversation[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    conversationService.list().then(setLoaded, (cause) => setError(cause instanceof Error ? cause.message : "Could not load the inbox."));
  }, []);

  return (
    <>
      <PageHeader title="Inbox" subtitle="Every WhatsApp and email conversation, one thread per person" />
      {loaded.some((item) => item.sample) && <SampleNote>These chats are invented examples until your WhatsApp and email APIs are connected. Messages you record on real leads also appear here.</SampleNote>}
      {error && <Banner tone="danger">{error}</Banner>}
      <LeadsGate>{(leads, now) => <Inbox leads={leads} now={now} loaded={loaded} />}</LeadsGate>
    </>
  );
}

function Inbox({ leads, now, loaded }: { leads: Lead[]; now: Date; loaded: Conversation[] }) {
  const { updateLeads } = useLeads();
  const [local, setLocal] = useState<Record<string, LocalChanges>>({});
  const [filter, setFilter] = useState("reply");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState("");
  const [notice, setNotice] = useState({ tone: "success" as "success" | "danger", text: "" });
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const change = (id: string, patch: LocalChanges) => setLocal((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  const say = (text: string) => setNotice({ tone: "success", text });

  // An API thread for a lead replaces the thread built from recorded messages.
  const fromApi = new Set(loaded.map((item) => item.leadId));
  const recorded = leads.filter((lead) => !fromApi.has(lead.id)).map((lead) => leadConversation(lead, now)).filter((item) => item !== null);
  const items: InboxItem[] = [...recorded, ...loaded].map((item) => {
    const changes = local[item.id] ?? {};
    const sent = changes.sent ?? [];
    return {
      ...item,
      owner: changes.owner !== undefined ? changes.owner : item.owner,
      starred: changes.starred ?? item.stage === "Prospect ★",
      messages: [...item.messages, ...sent],
      needsReply: item.needsReply && !sent.length,
      done: changes.done ?? false,
      snoozed: changes.snoozed ?? "",
    };
  });

  const query = search.trim().toLowerCase();
  const found = items.filter((item) => !query || [item.name, item.company, ...item.messages.map((m) => m.text)].some((text) => text.toLowerCase().includes(query)));
  const keep = FILTERS.find(([key]) => key === filter)![2];
  const shown = found.filter(keep);
  const current = shown.find((item) => item.id === openId) ?? shown[0];
  // Phones and tablets show the list or one chat. Wide screens show both.
  const chatOpen = current !== undefined && current.id === openId;
  const panel = useScrollToPanel<HTMLDivElement>(chatOpen ? openId : "");

  const toggleStar = (item: InboxItem) => {
    if (item.leadId) void updateLeads([item.leadId], (lead) => stagePatch(lead, item.starred ? "In conversation" : "Prospect ★"));
    if (item.sample || fromApi.has(item.leadId)) change(item.id, { starred: !item.starred });
    say(item.starred ? `Star removed from ${item.name}.` : `${item.name} starred.`);
  };
  const toggleDone = (item: InboxItem) => {
    change(item.id, { done: !item.done });
    say(item.done ? `${item.name} reopened.` : `${item.name} marked done.`);
  };

  const send = async (item: InboxItem, channel: Channel, text: string, markDone: boolean): Promise<boolean> => {
    try {
      if (!item.sample) await messageService.send({ leadId: item.leadId ?? item.id, channel, from: "", subject: "", text });
      const lead = leads.find(({ id }) => id === item.leadId);
      if (lead) await updateLeads([lead.id], (entry) => sentMessagePatch(entry, channel, text, `${CHANNEL_LABELS[channel]} message`));
      if (!lead || fromApi.has(item.leadId)) {
        change(item.id, { sent: [...(local[item.id]?.sent ?? []), { id: `${item.id}-${Date.now()}`, kind: "out", channel, meta: "Just now", text }] });
      }
      if (markDone) change(item.id, { done: true });
      say(item.sample ? "Added to the sample chat. Nothing was really sent." : messageService.canSend() ? `Sent to ${item.name}.` : "Recorded as sent. Sending is not connected yet.");
      return true;
    } catch (cause) {
      setNotice({ tone: "danger", text: cause instanceof Error ? cause.message : "Could not send the message." });
      return false;
    }
  };

  // Shortcuts: J/K next and previous, R reply, S star, E done
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.metaKey || event.ctrlKey || event.altKey || target.closest("input, textarea, select") || !current) return;
      const index = shown.indexOf(current);
      const actions: Record<string, () => void> = {
        j: () => setOpenId(shown[Math.min(index + 1, shown.length - 1)].id),
        k: () => setOpenId(shown[Math.max(index - 1, 0)].id),
        r: () => replyBox.current?.focus(),
        s: () => toggleStar(current),
        e: () => toggleDone(current),
      };
      const action = actions[event.key.toLowerCase()];
      if (action) {
        event.preventDefault();
        action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div ref={panel} className="flex scroll-mt-18 flex-col gap-5">
      {notice.text && <Banner tone={notice.tone} action={<button type="button" className="font-semibold" onClick={() => say("")}>Dismiss</button>}>{notice.text}</Banner>}
      <div className="grid items-start gap-3.5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card aria-label="Conversations" className={cn("p-0", chatOpen && "max-lg:hidden")}>
          <div className="flex flex-col gap-2.5 border-b border-line-soft p-3">
            <Input type="search" aria-label="Search conversations" placeholder="Search people, companies, messages…" value={search} onChange={(event) => setSearch(event.target.value)} />
            <div role="group" aria-label="Filter conversations" className="flex flex-wrap gap-1.5">
              {FILTERS.map(([key, label, matches]) => <PillButton key={key} active={filter === key} count={found.filter(matches).length} onClick={() => setFilter(key)}>{label}</PillButton>)}
            </div>
          </div>
          <div className="overflow-y-auto lg:max-h-[720px]">
            {shown.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={item === current ? "true" : undefined}
                onClick={() => setOpenId(item.id)}
                className={cn("flex w-full flex-col gap-1 border-b border-line-soft px-3.5 py-3 text-left", item === current ? "lg:bg-brand-soft/60" : "hover:bg-canvas")}
              >
                <span className="flex w-full items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">{item.name} {item.starred && <span aria-label="Starred" className="text-warning">★</span>}</span>
                  <span className="text-[11px] whitespace-nowrap text-muted">{item.when}</span>
                </span>
                <span className="text-xs text-muted">{[item.company, item.owner].filter(Boolean).join(" · ")}</span>
                <span className="line-clamp-2 text-xs text-body">{item.messages.findLast((m) => m.kind !== "system")?.text}</span>
                <span className="text-[11px] font-semibold text-brand-dark">{item.intent}{item.snoozed && ` · Snoozed: ${item.snoozed}`}{item.sample && " · Sample"}</span>
              </button>
            ))}
            {!shown.length && <EmptyState title={filter === "reply" ? "All caught up" : "No conversations here"}>{filter === "reply" ? "Every reply has been answered." : "Try another filter or search."}</EmptyState>}
          </div>
        </Card>
        {current && (
          <ConversationThread
            key={current.id}
            item={current}
            open={chatOpen}
            onBack={() => setOpenId("")}
            replyBox={replyBox}
            onSend={(channel, text, done) => send(current, channel, text, done)}
            onStar={() => toggleStar(current)}
            onDone={() => toggleDone(current)}
            onSnooze={(until) => { change(current.id, { snoozed: until }); say(until ? `${current.name} snoozed: ${until}.` : `${current.name} is back in the inbox.`); }}
            onAssign={(owner) => { if (current.leadId) void updateLeads([current.leadId], { owner }); change(current.id, { owner }); say(`${current.name} ${owner ? `assigned to ${owner}` : "is unassigned"}.`); }}
          />
        )}
      </div>
      <p className="text-xs text-muted max-lg:hidden">Shortcuts: J / K next and previous · R reply · S star · E done</p>
    </div>
  );
}
