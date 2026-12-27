import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="p-8 text-center text-sm">
      <b>{title}</b>
      {children && <div className="mt-1 text-[13px] text-muted">{children}</div>}
    </div>
  );
}
