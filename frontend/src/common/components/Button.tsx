import type { ComponentProps } from "react";
import { cn } from "@/common/utils/cn";

const VARIANTS = {
  default: "border-control bg-white text-ink hover:bg-canvas",
  primary: "border-brand bg-brand text-white hover:bg-brand-dark",
  danger: "border-danger-soft bg-white text-danger hover:bg-danger-soft",
  ai: "border-ai/20 bg-ai-soft text-ai hover:bg-ai/10",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ variant = "default", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "button",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
