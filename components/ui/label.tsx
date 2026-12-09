import * as React from "react";
import { cn } from "@/lib/utils";

// shadcn/ui label as a plain <label>: the Radix version is a Client Component and would ship
// JavaScript for no interaction. Wraps its field, so the text sits above it.
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label data-slot="label" className={cn("grid gap-1.5 text-[0.9rem] font-medium", className)} {...props} />;
}

export { Label };
