// Crawls every sitemap URL on a running server, then every internal link and image on those pages.
// Usage: npm run build && npx next start -p 3917, then: node scripts/check-site.mjs http://localhost:3917
const base = process.argv[2] ?? "http://localhost:3000";
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(new URL(m[1]).pathname, base).href);

const status = new Map();
const firstSeenOn = new Map();
const problems = [];

for (const url of pages) {
  const res = await fetch(url, { redirect: "manual" });
  status.set(url, res.status);
  if (res.status !== 200) {
    problems.push(`page ${new URL(url).pathname} -> ${res.status}`);
    continue;
  }
  const html = await res.text();
  const path = new URL(url).pathname;
  const refs = [
    ...[...html.matchAll(/<a\s[^>]*href="([^"#]+)/g)].map((m) => m[1]),
    ...[...html.matchAll(/<img\s[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]),
  ];
  for (const ref of refs.map((r) => r.replace(/&amp;/g, "&"))) {
    if (!ref.startsWith("/") || ref.startsWith("//")) continue;
    const u = new URL(ref, base).href;
    if (!firstSeenOn.has(u)) firstSeenOn.set(u, path);
  }
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`page ${path} does not have exactly one <h1>`);
}

for (const [u, from] of firstSeenOn) {
  if (!status.has(u)) status.set(u, (await fetch(u, { redirect: "manual" })).status);
  if (status.get(u) >= 400) problems.push(`link ${new URL(u).pathname} -> ${status.get(u)} (first seen on ${from})`);
}

console.log(`pages: ${pages.length}, internal links and images checked: ${firstSeenOn.size}`);
if (problems.length) {
  console.log(problems.join("\n"));
  process.exit(1);
}
console.log("OK");
