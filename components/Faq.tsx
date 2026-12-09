import { cn } from "@/lib/utils";

/**
 * Questions and answers on native <details>: opens and closes without JavaScript (ADR 0007).
 * The FAQPage JSON-LD stays on the page that uses it.
 */
export default function Faq({ items, className }: { items: { q: string; a: React.ReactNode }[]; className?: string }) {
  return (
    <div className={cn("mt-6", className)}>
      {items.map((f) => (
        <details key={f.q} className="group border-b border-[#d3c5ae] py-[18px]">
          <summary className="flex cursor-pointer list-none justify-between gap-4 font-serif text-[1.25rem] leading-[normal] font-semibold after:font-sans after:text-gold after:content-['+'] group-open:after:content-['–'] [&::-webkit-details-marker]:hidden">
            {f.q}
          </summary>
          <p className="mt-2.5 mb-0 text-ink-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
