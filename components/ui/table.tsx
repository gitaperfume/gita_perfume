import * as React from "react";
import { cn } from "@/lib/utils";

// shadcn/ui table, restyled to the Gita guide tables. No "use client": it is plain markup.

/** Table in a rounded, horizontally scrollable frame. */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="mt-2 mb-[1em] overflow-x-auto rounded-card border border-line bg-surface"
    >
      <table
        data-slot="table"
        className={cn(
          "w-full min-w-[480px] border-collapse text-[0.95rem] max-sm:min-w-0 max-sm:text-[0.88rem]",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_th]:bg-tint", className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child>*]:border-b-0", className)} {...props} />;
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={className} {...props} />;
}

const cell = "border-b border-line px-4 py-3 text-left align-top max-sm:p-2.5";

/** Header cell, for column headings and row headings (scope="row"). */
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th data-slot="table-head" className={cn(cell, "font-semibold", className)} {...props} />;
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn(cell, className)} {...props} />;
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
