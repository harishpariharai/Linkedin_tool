import type { ReactNode } from "react";
import { cn } from "@/common/utils/cn";

/** "Label ........ value" line used in settings cards. A long value moves under its label, unless `oneLine` is set. */
export function InfoRow({ label, oneLine, children }: { label: ReactNode; oneLine?: boolean; children: ReactNode }) {
  return (
    <div className={cn("flex items-center justify-between gap-x-4 gap-y-1 border-t border-line-soft py-3 text-[13px]", !oneLine && "flex-wrap")}>
      <span>{label}</span>
      <span className="font-semibold">{children}</span>
    </div>
  );
}
