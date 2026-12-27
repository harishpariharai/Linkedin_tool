"use client";

import { useState } from "react";
import { Banner, Button, Field, PillButton, SampleNote, Select, Textarea } from "@/common/components";
import { CHANNEL_LABELS, CHANNELS } from "@/common/constants/channels";
import { AI_TONES, PURPOSES, templateAiService, type AiOption, type AiRequest } from "@/services/templateAiService";

interface AiGeneratorProps {
  onUse: (option: AiOption, request: AiRequest) => void;
  onCancel: () => void;
}

export function AiGenerator({ onUse, onCancel }: AiGeneratorProps) {
  const [request, setRequest] = useState<AiRequest>({ request: "", channel: "whatsapp", purpose: "First message", tone: "Friendly" });
  const [result, setResult] = useState<{ options: AiOption[]; request: AiRequest } | null>(null);
  const [seed, setSeed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      setResult({ options: await templateAiService.generate(request, seed), request });
      setSeed(seed + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not generate a template.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      <h2 className="font-semibold">✦ Generate a template with AI</h2>
      {!templateAiService.isLive() && <SampleNote>AI is not connected yet. These options are built from fixed sentences and keywords in your request.</SampleNote>}
      <Field label="What should it do?">
        <Textarea rows={4} placeholder="e.g. First WhatsApp message for D2C founders who posted about rising Meta ad costs. Offer a free audit of their ads." value={request.request} onChange={(event) => setRequest({ ...request, request: event.target.value })} />
      </Field>
      <div role="group" aria-label="Channel" className="flex flex-wrap gap-1.5">
        {CHANNELS.map((channel) => <PillButton key={channel} active={request.channel === channel} onClick={() => setRequest({ ...request, channel })}>{CHANNEL_LABELS[channel]}</PillButton>)}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Purpose"><Select value={request.purpose} onChange={(event) => setRequest({ ...request, purpose: event.target.value as AiRequest["purpose"] })}>{PURPOSES.map((purpose) => <option key={purpose}>{purpose}</option>)}</Select></Field>
        <Field label="Tone"><Select value={request.tone} onChange={(event) => setRequest({ ...request, tone: event.target.value as AiRequest["tone"] })}>{AI_TONES.map((tone) => <option key={tone}>{tone}</option>)}</Select></Field>
      </div>
      <div className="flex gap-2">
        <Button variant="ai" disabled={!request.request.trim() || loading} onClick={() => void generate()}>{loading ? "Generating…" : result ? "Generate again" : "Generate 3 options"}</Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
      {error && <Banner tone="danger">{error}</Banner>}
      {result?.options.map((option) => (
        <article key={option.angle} className="flex flex-col gap-2 rounded-[10px] border border-line p-3 text-[13px]">
          <b>{option.angle}</b>
          {option.subject && <div className="font-medium">Subject: {option.subject}</div>}
          <div className="whitespace-pre-line">{option.body}</div>
          <Button variant="primary" className="self-start" onClick={() => onUse(option, result.request)}>Use this</Button>
        </article>
      ))}
    </div>
  );
}
