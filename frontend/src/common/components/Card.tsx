import type { ComponentProps } from "react";
import { cn } from "@/common/utils/cn";

/** Styled in globals.css, so classes passed in (e.g. "p-0") always win. */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("card", className)} {...props} />;
}
