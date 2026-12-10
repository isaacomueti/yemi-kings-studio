// Runs before `vite dev` and `vite build`. Writes public/sitemap.xml.
import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://charming-gallery-bookings.lovable.app";

interface Entry {
  path: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

const staticEntries: Entry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/gallery", changefreq: "weekly", priority: "0.9" },
  { path: "/auth", changefreq: "monthly", priority: "0.3" },
];

async function fetchDynamic(): Promise<Entry[]> {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(`${url}/rest/v1/gallery_items?select=collection&is_visible=eq.true`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) return [];
    const rows: Array<{ collection: string | null }> = await res.json();
    const slugs = Array.from(new Set(rows.map((r) => (r.collection ?? "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).filter(Boolean)));
    return slugs.map((slug) => ({ path: `/gallery/${slug}`, changefreq: "weekly" as const, priority: "0.7" }));
  } catch { return []; }
}

function render(entries: Entry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ].filter(Boolean).join("\n"),
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

(async () => {
  try {
    const dyn = await fetchDynamic();
    // dedupe by path
    const seen = new Set<string>();
    const all = [...staticEntries, ...dyn].filter((e) => {
      if (seen.has(e.path)) return false;
      seen.add(e.path);
      return true;
    });
    writeFileSync(resolve("public/sitemap.xml"), render(all));
    console.log(`[sitemap] wrote ${all.length} entries`);
  } catch (e) {
    console.warn("[sitemap] generation failed, keeping existing sitemap:", (e as Error).message);
  }
})();
