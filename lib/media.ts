import "server-only";
import fs from "node:fs";
import path from "node:path";

// Single entry point for site photos. Today photos are found by FILE NAME in /public/images at
// build time (drop a file, redeploy; anything missing falls back to the drawn placeholder).
// When photos move to object storage (e.g. uploads from an admin), only this module changes:
// keep the exported function names and return public URLs.
const PUBLIC = path.join(process.cwd(), "public");
const EXTS = ["webp", "jpg", "jpeg", "png", "avif"];

function find(dir: string, base: string): string | undefined {
  for (const ext of EXTS) {
    for (const name of [`${base}.${ext}`, `${base}.${ext.toUpperCase()}`]) {
      if (fs.existsSync(path.join(PUBLIC, dir, name))) return `/${dir}/${name}`;
    }
  }
}

function list(dir: string, exts: string[] = EXTS): string[] {
  const abs = path.join(PUBLIC, dir);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((f) => exts.includes(f.split(".").pop()!.toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((f) => `/${dir}/${f}`);
}

/** Main photo first, then extra angles: <slug>.jpg, <slug>-2.jpg … <slug>-6.jpg */
export function productPhotos(slug: string): string[] {
  const main = find("images/products", slug);
  const extra = [2, 3, 4, 5, 6].map((n) => find("images/products", `${slug}-${n}`)).filter(Boolean) as string[];
  return main ? [main, ...extra] : extra;
}

export const categoryPhoto = (slug: string) => find("images/categories", slug);
export const heroPhoto = () => find("images", "hero");
export const aboutPhoto = () => find("images", "about");
export const logoFile = () =>
  find("images", "logo") ?? (fs.existsSync(path.join(PUBLIC, "images/logo.svg")) ? "/images/logo.svg" : undefined);

/** Warehouse / ready-stock photos (home + about): every image in /public/images/facility, in filename order. */
export const facilityPhotos = () => list("images/facility");

/** Shipping / logistics steps (home): every image in /public/images/shipping, in filename order. */
export const shippingPhotos = () => list("images/shipping");

/** Photo of the building front (contact page): /public/images/building.* */
export const buildingPhoto = () => find("images", "building");

/** Showroom photos (home + about): every image in /public/images/showroom, in filename order. */
export const showroomPhotos = () => list("images/showroom");

/** Lookup key for per-photo captions and alt text: "/images/showroom/01-front-desk.jpg" -> "front-desk". */
export const photoKey = (src: string) =>
  src
    .split("/")
    .pop()!
    .replace(/\.[^.]+$/, "")
    .replace(/^\d+[-_ ]*/, "");

/** Turns "02-screen-printing.jpg" into "Screen printing" for alt text and captions. */
export function captionFromFile(src: string) {
  const base = src
    .split("/")
    .pop()!
    .replace(/\.[^.]+$/, "")
    .replace(/^\d+[-_ ]*/, "")
    .replace(/[-_]+/g, " ");
  // Keep the file's own capitals (e.g. "ZF-Parfume" -> "ZF Parfume"); otherwise capitalise the first letter.
  return base === base.toLowerCase() ? base.charAt(0).toUpperCase() + base.slice(1) : base;
}

/** Client brand logos for the "Trusted by" strip: every image (incl. SVG) in /public/images/clients, in filename order. */
export const clientLogos = () => list("images/clients", [...EXTS, "svg"]);
