import type { ReactNode } from "react";

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children?: ReactNode;
}

/** The padding makes a 44px touch area on small screens. The negative margin keeps the layout unchanged. */
export function Checkbox({ label, checked, onChange, children }: CheckboxProps) {
  return (
    <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 max-xl:-m-3.5 max-xl:p-3.5">
      <input type="checkbox" aria-label={label} className="size-4" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {children}
    </label>
  );
}
