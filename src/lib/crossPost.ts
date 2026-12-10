import { supabase } from "@/integrations/supabase/client";

export type CrossTarget = "editorial" | "articles" | "magazine" | "royalties";

export interface CrossSource {
  title: string;
  slug: string;
  excerpt?: string | null;
  cover_url?: string | null;
  content?: any | null;
  body?: string | null;
  gallery_urls?: string[] | null;
  cover_position?: string | null;
  cover_zoom?: number | null;
  display_date?: string | null;
  display_order?: number;
  category?: string | null;
  published?: boolean;
}

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function uniqueSlug(table: string, baseSlug: string): Promise<string> {
  let slug = baseSlug || "post";
  for (let i = 0; i < 50; i++) {
    const { data } = await supabase.from(table as any).select("id").eq("slug", slug).maybeSingle();
    if (!data) return slug;
    slug = `${baseSlug}-${i + 2}`;
  }
  return `${baseSlug}-${Date.now()}`;
}

export async function crossPost(target: CrossTarget, src: CrossSource) {
  const baseSlug = src.slug || slugify(src.title);
  const isPublished = !!src.published;
  const nowIso = new Date().toISOString();
  const galleryUrls = (src.gallery_urls ?? []).filter(Boolean);

  if (target === "editorial") {
    const slug = await uniqueSlug("editorial_posts", baseSlug);
    return supabase.from("editorial_posts").insert({
      slug, title: src.title, excerpt: src.excerpt ?? null,
      cover_url: src.cover_url ?? null, content: src.content ?? null,
      body: src.body ?? null, gallery_urls: galleryUrls,
      cover_position: src.cover_position ?? null,
      cover_zoom: src.cover_zoom ?? 1,
      display_date: src.display_date ?? null,
      display_order: src.display_order ?? 0,
      category: src.category ?? "editorial",
      published: isPublished,
      published_at: isPublished ? nowIso : null,
    } as any);
  }
  if (target === "articles") {
    const slug = await uniqueSlug("articles", baseSlug);
    return supabase.from("articles").insert({
      slug, title: src.title, excerpt: src.excerpt ?? null,
      cover_url: src.cover_url ?? null, content: src.content ?? null,
      gallery_urls: galleryUrls,
      cover_position: src.cover_position ?? null,
      cover_zoom: src.cover_zoom ?? 1,
      display_date: src.display_date ?? null,
      display_order: src.display_order ?? 0,
      category: src.category ?? "editorial",
      status: isPublished ? "published" : "draft",
      published_at: isPublished ? nowIso : null,
    } as any);
  }
  if (target === "magazine") {
    const slug = await uniqueSlug("magazine_issues", baseSlug);
    return supabase.from("magazine_issues").insert({
      slug, title: src.title, description: src.excerpt ?? null,
      cover_url: src.cover_url ?? null, content: src.content ?? null,
      gallery_urls: galleryUrls,
      cover_position: src.cover_position ?? null,
      cover_zoom: src.cover_zoom ?? 1,
      display_date: src.display_date ?? null,
      display_order: src.display_order ?? 0,
      published: isPublished,
      published_at: isPublished ? nowIso : null,
    } as any);
  }
  // royalties
  const slug = await uniqueSlug("hall_of_fame_queens", baseSlug);
  return supabase.from("hall_of_fame_queens").insert({
    slug, name: src.title, bio: src.body ?? null, bio_rich: src.content ?? null,
    portrait_url: src.cover_url ?? null,
    gallery_urls: galleryUrls,
    cover_position: src.cover_position ?? null,
    cover_zoom: src.cover_zoom ?? 1,
    display_date: src.display_date ?? null,
    display_order: src.display_order ?? 0,
    published: isPublished,
  } as any);
}

export async function duplicateRow(table: string, row: any) {
  const { id, created_at, updated_at, published_at, ...rest } = row;
  const titleKey = "title" in rest ? "title" : "name";
  const baseTitle = (rest[titleKey] || "Untitled") + " (copy)";
  const baseSlug = await uniqueSlug(table, slugify(baseTitle));
  const payload: any = {
    ...rest,
    [titleKey]: baseTitle,
    slug: baseSlug,
    published: false,
    status: "status" in rest ? "draft" : undefined,
    published_at: null,
  };
  // strip undefined
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
  return supabase.from(table as any).insert(payload);
}

export const CROSS_TARGETS: { key: CrossTarget; label: string }[] = [
  { key: "editorial", label: "Editorial" },
  { key: "articles", label: "Articles" },
  { key: "magazine", label: "Magazine" },
  { key: "royalties", label: "Royalties" },
];
