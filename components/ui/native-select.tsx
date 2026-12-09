import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./input";

// shadcn/ui native select, simplified: the browser's own arrow is kept (no icon library, no wrapper),
// styled like the inputs. A plain <select> needs no JavaScript.
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return <select data-slot="native-select" className={cn(fieldClass, className)} {...props} />;
}

export { NativeSelect };
