import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface PageHero {
  eyebrow?: string | null;
  title?: string | null;
  subtitle?: string | null;
}

/**
 * Load admin-edited hero text for a page slug, falling back to provided defaults.
 * If no row exists, defaults are returned unchanged.
 */
export function usePageHero(slug: string, defaults: PageHero): PageHero {
  const [data, setData] = useState<PageHero>(defaults);

  useEffect(() => {
    let cancelled = false;
    (supabase as any)
      .from("page_hero")
      .select("eyebrow,title,subtitle")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data: row }: any) => {
        if (cancelled || !row) return;
        setData({
          eyebrow: row.eyebrow ?? defaults.eyebrow ?? null,
          title: row.title ?? defaults.title ?? null,
          subtitle: row.subtitle ?? defaults.subtitle ?? null,
        });
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return data;
}
