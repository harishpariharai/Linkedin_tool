"use client";

import { useEffect, useRef } from "react";
import { Button, Field, Input, Textarea } from "@/common/components";
import type { Lead } from "@/common/types/lead";
import { blankLead, systemActivity } from "@/common/utils/lead";

export function AddLeadDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (lead: Lead) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (name: string) => String(data.get(name) ?? "").trim();
    onAdd(
      blankLead({
        id: `m${Date.now().toString(36)}`,
        name: get("name"),
        company: get("company"),
        email: get("email"),
        whatsapp: get("whatsapp"),
        linkedinUrl: get("linkedinUrl"),
        postText: get("postText"),
        activity: [systemActivity("Lead added", "Added by hand")],
      }),
    );
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="Add lead" className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-xl p-5 backdrop:bg-ink/40">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Add an organic lead</h2>
        <Field label="Name"><Input name="name" required pattern=".*\S.*" /></Field>
        <Field label="Company"><Input name="company" /></Field>
        <Field label="Email"><Input name="email" type="email" /></Field>
        <Field label="WhatsApp"><Input name="whatsapp" type="tel" placeholder="+91 98765 43210" pattern="\+?[0-9 ]{8,16}" title="Digits only, with country code" /></Field>
        <Field label="LinkedIn profile"><Input name="linkedinUrl" type="url" placeholder="https://www.linkedin.com/in/…" /></Field>
        <Field label="How they came in"><Textarea name="postText" rows={3} /></Field>
        <div className="flex justify-end gap-2">
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" variant="primary">Add lead</Button>
        </div>
      </form>
    </dialog>
  );
}
