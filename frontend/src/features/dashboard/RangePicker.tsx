"use client";

import { useState } from "react";
import { Button, Field, Input } from "@/common/components";
import { cn } from "@/common/utils/cn";
import { dayKey, formatDay } from "@/common/utils/date";
import { RANGE_LABELS, type DateRange, type RangeKey } from "./metrics";

export type RangeChoice = RangeKey | DateRange;

interface RangePickerProps {
  value: RangeChoice;
  now: Date;
  onChange: (value: RangeChoice) => void;
}

export function RangePicker({ value, now, onChange }: RangePickerProps) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const custom = typeof value === "object" ? value : null;
  const today = dayKey(now);
  const tab = (active: boolean) =>
    cn("min-h-10 grow rounded-lg px-3 text-[13px] lg:min-h-9", active ? "bg-ink font-semibold text-white" : "text-body hover:bg-subtle");

  return (
    <div className="relative col-span-2">
      <div role="group" aria-label="Date range" className="flex flex-wrap gap-0.5 rounded-[10px] border border-line bg-white p-[3px]">
        {(Object.keys(RANGE_LABELS) as RangeKey[]).map((key) => (
          <button key={key} type="button" aria-pressed={value === key} className={tab(value === key)} onClick={() => { onChange(key); setOpen(false); }}>
            {RANGE_LABELS[key]}
          </button>
        ))}
        <button type="button" aria-expanded={open} className={tab(custom !== null)} onClick={() => setOpen(!open)}>
          {custom ? `${formatDay(custom.from)} – ${formatDay(custom.to)}` : "Custom…"}
        </button>
      </div>
      {open && (
        <form
          aria-label="Custom date range"
          className="absolute top-full right-0 z-20 mt-2 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-xl"
          onSubmit={(event) => {
            event.preventDefault();
            onChange({ from: new Date(`${from}T00:00`), to: new Date(`${to}T00:00`) });
            setOpen(false);
          }}
        >
          <Field label="From"><Input type="date" required max={to || today} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="To"><Input type="date" required min={from} max={today} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Apply</Button>
          </div>
        </form>
      )}
    </div>
  );
}
