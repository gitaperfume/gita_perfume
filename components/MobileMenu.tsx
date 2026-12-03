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

  return (
    <details ref={ref} className="nav-mobile">
      <summary aria-label={label}>
        <span />
        <span />
        <span />
      </summary>
      {children}
    </details>
  );
}
