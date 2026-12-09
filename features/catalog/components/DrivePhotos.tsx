import { getDict } from "@/lib/dictionaries";
import { driveCatalog, driveFoldersFor } from "@/features/catalog/drive";
import type { Lang } from "@/lib/i18n";

/** Link to the client's full photo catalog on Google Drive, plus the matching subfolders on a category or size page. */
export default function DrivePhotos({ lang, page }: { lang: Lang; page?: string }) {
  const t = getDict(lang).catalog;
  const folders = driveFoldersFor(page);
  return (
    <aside className="drive-box" aria-label={t.driveH}>
      <span className="drive-icon" aria-hidden="true">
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
      <div className="drive-text">
        <h2>{t.driveH}</h2>
        <p>{folders.length ? t.drivePFolders : t.driveP}</p>
      </div>
      <div className="drive-links">
        {folders.map((d) => (
          <a key={d.url} href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-ghost">
            {t.driveFolder(d.label)}
          </a>
        ))}
        <a href={driveCatalog} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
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
      </div>
    </aside>
  );
}
