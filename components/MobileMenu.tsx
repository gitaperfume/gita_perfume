"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Mobile menu built on <details>, so it still opens without JavaScript. The header stays mounted
 * across client-side navigation, which would leave the menu open over the next page; this closes
 * it whenever the path changes.
 */
export default function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  // Three bars that turn into a cross while the menu is open.
  const bar = "block h-0.5 w-[22px] bg-ink transition-all duration-200 ease-[ease]";
  return (
    <details ref={ref} className="group relative hidden max-nav:block">
      <summary
        aria-label={label}
        className="grid size-11 cursor-pointer list-none content-center justify-items-center gap-[5px] [&::-webkit-details-marker]:hidden"
      >
        <span className={`${bar} group-open:translate-y-[7px] group-open:rotate-45`} />
        <span className={`${bar} group-open:opacity-0`} />
        <span className={`${bar} group-open:-translate-y-[7px] group-open:-rotate-45`} />
      </summary>
      {children}
    </details>
  );
}
