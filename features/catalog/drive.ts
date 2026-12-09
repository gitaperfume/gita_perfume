// The client's photo catalog on Google Drive ("KOLEKSI BOTOL & CAP GITA PARFUME"), shared as "anyone with the link".
// To add or change a folder: paste its share link here and list it under the category or size page it belongs to.

const folder = (id: string) => `https://drive.google.com/drive/folders/${id}`;

export const driveCatalog = folder("1ZJFzV3jv46GMx92ZODK4ERCCWZPPA3OX");

type DriveFolder = { url: string; label: string };

const f = {
  mini: { url: folder("1aA5c5nvtNdz4X1c6c3kkgw2uhNSNP9Nm"), label: "3–15 ml" },
  rollOn: { url: folder("1_9FgrXuTQNtiIxV3y00ZMw8E1zIjZS1n"), label: "Roll on 3–15 ml" },
  drat20: { url: folder("15r9IstPkcET3bxOqukN7CBFIEtEMgwCg"), label: "20 ml drat" },
  drat30: { url: folder("105GUZpZs3r41AphglLJVM_RDpAamtJ7P"), label: "30 ml drat" },
  drat50: { url: folder("1rSLpwKnrY1UHq19pI3yt2fIkDs4RMoi2"), label: "50 ml drat" },
  easy30: { url: folder("1ShDxnl1qlwntpTFeOPKTv70b99636NSi"), label: "30 ml easy pump" },
  easy50: { url: folder("1psicJZ-lJeT0XCtUwZa5Hwae7udHJfIh"), label: "50 ml easy pump" },
  preOrder: { url: folder("1iCSC4CMS_9-Ie5at-vw4iUl7b6aOKWiJ"), label: "Pre-order" },
} satisfies Record<string, DriveFolder>;

/** Drive subfolders that match a category or size page (by slug). Pages not listed link to the whole catalog only. */
const byPage: Record<string, DriveFolder[]> = {
  "screw-spray-bottles": [f.drat20, f.drat30, f.drat50],
  "easy-pump-spray-bottles": [f.easy30, f.easy50],
  "mini-travel-sprays": [f.mini],
  "roll-on-bottles": [f.rollOn],
  "pre-order-bottles": [f.preOrder],
  "20ml": [f.drat20],
  "30ml": [f.drat30, f.easy30],
  "50ml": [f.drat50, f.easy50],
};

export const driveFoldersFor = (slug?: string): DriveFolder[] => (slug ? (byPage[slug] ?? []) : []);

/** Page slugs that have their own Drive folders (checked against the catalog in drive.test.ts). */
export const drivePageSlugs = Object.keys(byPage);
