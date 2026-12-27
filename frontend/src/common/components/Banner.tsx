import type { ReactNode } from "react";
import { cn } from "@/common/utils/cn";

const TONES = {
  success: "border-success/20 bg-success-soft text-success",
  warning: "border-warning/20 bg-warning-soft text-warning",
  danger: "border-danger/20 bg-danger-soft text-danger",
};

interface BannerProps {
  tone: keyof typeof TONES;
  children: ReactNode;
  action?: ReactNode;
}

export function Banner({ tone, children, action }: BannerProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex flex-wrap items-center gap-3 rounded-[10px] border px-4 py-3 text-[13px]", TONES[tone])}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {action}
    </div>
  );
}
