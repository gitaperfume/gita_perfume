import { notFound } from "next/navigation";

// Any unknown path under /id or /en shows the site's own 404 page (inside the normal header and footer).
export default function CatchAll() {
  notFound();
}
