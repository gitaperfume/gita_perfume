import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./input";

// shadcn/ui textarea, restyled like the inputs.
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(fieldClass, "block", className)} {...props} />;
}

export { Textarea };
