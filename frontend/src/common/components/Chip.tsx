import type { ReactNode } from "react";
import { cn } from "@/common/utils/cn";

const TONES = {
  neutral: "bg-subtle text-body",
  brand: "bg-brand-soft text-brand-dark",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  ai: "bg-ai-soft text-ai",
};

export type ChipTone = keyof typeof TONES;

export function Chip({ tone = "neutral", children }: { tone?: ChipTone; children: ReactNode }) {
  return (
    <span className={cn("inline-block rounded-[10px] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap", TONES[tone])}>
      {children}
    </span>
  );
}
