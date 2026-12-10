import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { slugify } from "@/lib/slug";

type Row = {
  id: string;
  image_url: string;
  collection: string | null;
  display_order: number;
  is_cover?: boolean;
  is_featured?: boolean;
};
type Album = { collection: string; image_url: string; order: number; featured: boolean };

export function HomeGallery() {
  const [items, setItems] = useState<Album[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("gallery_items")
        .select("id,image_url,collection,display_order,is_cover,is_featured")
        .eq("is_visible", true)
        .not("collection", "is", null)
        .order("display_order", { ascending: true });

      const rows = ((data ?? []) as Row[]).filter((r) => r.image_url && (r.collection ?? "").trim());

      // Group by collection, picking one representative per album:
      // is_cover > is_featured > earliest display_order.
      const map = new Map<string, Album & { rank: number }>();
      for (const r of rows) {
        const name = (r.collection as string).trim();
        const rank = r.is_cover ? 0 : r.is_featured ? 1 : 2;
        const existing = map.get(name);
        const featured = !!r.is_featured || !!existing?.featured;
        if (!existing || rank < existing.rank) {
          map.set(name, {
            collection: name,
            image_url: r.image_url,
            order: r.display_order,
            featured,
            rank,
          });
        } else {
          existing.featured = featured;
        }
      }

      const albums = Array.from(map.values()).sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.order - b.order;
      });

      setItems(albums.slice(0, 8));
    })();
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      id="gallery"
      data-screen-label="Gallery"
      className="relative z-10"
      style={{ padding: "clamp(80px,13vh,170px) 0 clamp(80px,13vh,170px)" }}
    >
      {/* Parallax reveal: transparent at top → solid background, so the hero
          logo frame shows through while the gallery rises over it. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(to bottom, rgba(5,6,8,0) 0, rgba(5,6,8,0.55) 12vh, hsl(var(--background)) 28vh)",
        }}
      />
      <div className="container-yk">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-[clamp(36px,5vh,64px)]">
          <div>
            <span className="yk-eyebrow mb-5">Gallery</span>
            <h2
              className="m-0 font-display text-foreground"
              style={{ fontWeight: 400, fontSize: "clamp(32px,4.8vw,68px)", lineHeight: 1.04, letterSpacing: "-0.015em" }}
            >
              From the archive.
            </h2>
          </div>
          <Link
            to="/gallery"
            className="font-body text-[11.5px] uppercase tracking-[0.24em] text-[hsl(34_12%_74%)] hover:text-foreground no-underline border-b border-white/20 pb-1"
          >
            View all collections →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-[clamp(10px,1.3vw,18px)]">
          {items.map((it, i) => {
            const aspect = i % 5 === 0 ? "4/5" : i % 3 === 0 ? "1/1" : "3/4";
            const to = `/gallery/${slugify(it.collection)}`;
            return (
              <Link key={it.collection} to={to} className="group block no-underline">
                <div
                  className="border border-white/[0.08] overflow-hidden bg-[#0c0d12]"
                  style={{ aspectRatio: aspect }}
                >
                  <img
                    src={it.image_url}
                    alt={it.collection}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="yk-label mt-2.5 truncate">{it.collection}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}