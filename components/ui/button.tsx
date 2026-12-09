import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { buttonStyles } from "@/lib/styles";
import { cn } from "@/lib/utils";

// shadcn/ui button, restyled to the Gita pill buttons. The classes live in lib/styles.ts so client
// components can reuse them without this file's cva and cn().
const buttonVariants = cva(buttonStyles.base, {
  variants: {
    variant: buttonStyles.variant,
    size: buttonStyles.size,
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

/** Pill button. With `asChild` it styles its child instead (a link that looks like a button). */
function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
