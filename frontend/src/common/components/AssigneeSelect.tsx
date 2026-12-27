import { cn } from "@/common/utils/cn";
import { TEAM } from "@/config/app.config";
import { Select } from "./Field";

interface AssigneeSelectProps {
  value: string | null;
  onChange: (owner: string | null) => void;
  label: string;
  className?: string;
}

export function AssigneeSelect({ value, onChange, label, className }: AssigneeSelectProps) {
  return (
    <Select
      aria-label={label}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value || null)}
      className={cn("w-auto", !value && "border-dashed border-warning text-warning", className)}
    >
      <option value="">Unassigned</option>
      {TEAM.map((name) => <option key={name}>{name}</option>)}
    </Select>
  );
}
