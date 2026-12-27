import { cn } from "@/common/utils/cn";

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn("relative h-6 w-10 before:absolute before:-inset-2.5 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-control")}>
      <span className={cn("absolute top-[3px] size-[18px] rounded-full bg-white transition-[left]", checked ? "left-[19px]" : "left-[3px]")} />
    </button>
  );
}
