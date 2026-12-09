import { getDict } from "@/lib/dictionaries";
import { driveCatalog, driveFoldersFor } from "@/features/catalog/drive";
import type { Lang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { card } from "@/lib/styles";
import { cn } from "@/lib/utils";

/** Link to the client's full photo catalog on Google Drive, plus the matching subfolders on a category or size page. */
export default function DrivePhotos({ lang, page }: { lang: Lang; page?: string }) {
  const t = getDict(lang).catalog;
  const folders = driveFoldersFor(page);
  return (
    <aside
      className={cn(
        card,
        "mt-2 mb-5 flex flex-wrap items-center gap-x-[18px] gap-y-3.5 px-[22px] py-[18px] max-sm:items-start max-sm:p-4",
      )}
      aria-label={t.driveH}
    >
      <span
        className="grid size-11 flex-none place-items-center rounded-full bg-tint text-gold max-sm:size-[38px]"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m21 16-5-5-8 8" />
        </svg>
      </span>
      <div className="min-w-0 flex-[1_1_260px]">
        <h2 className="m-0 text-[1.35rem]">{t.driveH}</h2>
        <p className="mt-0.5 mb-0 text-[0.95rem] text-ink-muted">{folders.length ? t.drivePFolders : t.driveP}</p>
      </div>
      <div className="flex flex-wrap justify-end gap-2 max-sm:w-full max-sm:justify-start">
        {folders.map((d) => (
          <Button key={d.url} asChild size="sm" variant="ghost" className="border-line">
            <a href={d.url} target="_blank" rel="noopener noreferrer">
              {t.driveFolder(d.label)}
            </a>
          </Button>
        ))}
        <Button asChild size="sm" className="max-sm:flex-[1_1_100%]">
          <a href={driveCatalog} target="_blank" rel="noopener noreferrer">
            {t.driveBtn}
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
          </a>
        </Button>
      </div>
    </aside>
  );
}
