import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  note?: ReactNode;
}

export function StatCard({ label, value, note }: StatCardProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-white px-3.5 py-3.5 sm:px-4.5 sm:py-4">
      <div className="text-[13px] font-medium text-muted">{label}</div>
      <div className="text-2xl font-bold sm:text-3xl tracking-tight">{value}</div>
      {note && <div className="text-xs font-medium text-muted">{note}</div>}
    </div>
  );
}
