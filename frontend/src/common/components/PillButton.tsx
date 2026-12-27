import type { ComponentProps } from "react";
import { cn } from "@/common/utils/cn";

interface PillButtonProps extends ComponentProps<"button"> {
  active: boolean;
  count?: number;
}

/** Filter or option button that can be on or off. */
export function PillButton({ active, count, className, children, ...props }: PillButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "min-h-9 rounded-full border px-3 text-xs font-semibold",
        active ? "border-ink bg-ink text-white" : "border-control bg-white text-ink hover:border-ink",
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined && <span className="ml-1.5 opacity-70">{count.toLocaleString("en-IN")}</span>}
    </button>
  );
}
