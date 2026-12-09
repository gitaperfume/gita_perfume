import * as React from "react";
import { cn } from "@/lib/utils";

/** Look shared by text fields, selects and text areas (Gita form style, not the shadcn default). */
export const fieldClass =
  "min-h-12 w-full rounded-[10px] border border-line bg-cream px-3.5 py-3 font-sans text-[1rem] leading-[normal] font-normal text-ink focus:border-transparent focus:outline-2 focus:outline-offset-0 focus:outline-gold-soft";

// shadcn/ui input, restyled.
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldClass, className)} {...props} />;
}

export { Input };
