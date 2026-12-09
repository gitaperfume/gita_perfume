"use client";

import { useRef, useState } from "react";

/**
 * Search box for the catalog. Filters the product cards already on the page (each card carries a
 * data-search string with its name, catalog code, sizes, category and finishes in both languages),
 * so it needs no server and the full list still shows without JavaScript.
 * Every word typed must match; "30ml" and "30 ml" both work.
 *
 * Filtering runs in the change handler (not an effect): the cards are server-rendered DOM, so
 * hiding them is a side effect of the user's typing, and the empty-result message is set in the
 * same event.
 */
export default function CatalogSearch({
  label,
  placeholder,
  countLabel,
  noResults,
}: {
  label: string;
  placeholder: string;
  countLabel: { one: string; many: string };
  noResults: string;
}) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  function filter(value: string) {
    setQ(value);
    const scope = ref.current?.closest("section") ?? document;
    const cards = Array.from(scope.querySelectorAll<HTMLElement>("[data-search]"));
    const words = value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const hay = card.dataset.search!.toLowerCase();
      const squashed = hay.replace(/\s+/g, "");
      const hit = words.every((w) => hay.includes(w) || squashed.includes(w));
      card.hidden = !hit;
      if (hit) n++;
    }
    setShown(words.length ? n : null);
    const count = scope.querySelector<HTMLElement>("[data-result-count]");
    if (count) count.textContent = (n === 1 ? countLabel.one : countLabel.many).replace("{n}", String(n));
  }

  return (
    <div className="mb-[18px]" ref={ref}>
      <label className="sr-only" htmlFor="catalog-q">
        {label}
      </label>
      <input
        id="catalog-q"
        type="search"
        value={q}
        onChange={(e) => filter(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className="h-12 w-full max-w-[560px] rounded-full border border-line bg-surface bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2718%27%20height=%2718%27%20fill=%27none%27%20stroke=%27%238a6a3a%27%20stroke-width=%272%27%20stroke-linecap=%27round%27%3E%3Ccircle%20cx=%278%27%20cy=%278%27%20r=%276%27/%3E%3Cpath%20d=%27m13%2013%204%204%27/%3E%3C/svg%3E')] bg-position-[18px_center] bg-no-repeat pr-[18px] pl-[46px] text-[1rem] text-ink focus:border-transparent focus:outline-2 focus:outline-offset-1 focus:outline-gold-soft"
      />
      {shown === 0 && (
        <p className="mt-3 mb-0 text-ink-muted" role="status">
          {noResults}
        </p>
      )}
    </div>
  );
}
