/** Key figures ("200+ bottle models") under the page intro (home and about). */
export default function Stats({ stats }: { stats: [string, string][] }) {
  return (
    <dl className="mt-[2em] mb-0 grid grid-cols-[repeat(3,auto)] justify-start gap-8 max-sm:grid-cols-3 max-sm:gap-3">
      {stats.map(([k, v]) => (
        <div key={k} className="border-l border-line pl-4 max-sm:pl-2.5">
          <dt className="text-[0.82rem] text-ink-muted">{k}</dt>
          <dd className="m-0 font-serif text-[2rem] leading-[normal] font-semibold max-sm:text-[1.5rem]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
