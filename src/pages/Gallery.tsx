import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { slugify } from "@/lib/slug";

type Item = { id: string; collection: string | null; image_url: string; title: string | null; display_order: number; is_cover?: boolean };
type Album = { name: string; cover: string | null; count: number };

export default function Gallery() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [photos, setPhotos] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    supabase
      .from("gallery_items")
      .select("id,collection,image_url,title,display_order,is_visible,is_cover")
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setError(error.message);
          setLoading(false);
          return;
        }
        const rows = ((data ?? []) as Item[]).filter((r) => r.image_url);
        setPhotos(rows);
        const map = new Map<string, Album>();
        for (const r of rows) {
          const name = (r.collection ?? "").trim();
          if (!name) continue;
          const a = map.get(name) ?? { name, cover: null, count: 0 };
          if (r.is_cover) a.cover = r.image_url;
          else if (!a.cover) a.cover = r.image_url;
          a.count += 1;
          map.set(name, a);
        }
        setAlbums(Array.from(map.values()));
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  // Progressively reveal photos to avoid blocking the main thread when there are many images.
  useEffect(() => {
    if (loading) return;
    if (visibleCount >= photos.length) return;
    const t = window.setTimeout(() => {
      setVisibleCount((n) => Math.min(n + 24, photos.length));
    }, 150);
    return () => window.clearTimeout(t);
  }, [loading, visibleCount, photos.length]);

  return (
    <div className="relative bg-background text-foreground min-h-screen">
      <SEO title="Gallery — Yemi Kings" description="Browse photo collections by Yemi Kings — portraits, weddings, editorial." path="/gallery" />
      <YkHeader />
      <main className="pt-32 pb-20">
        <div className="container-yk text-center mb-16">
          <h1 className="font-display text-foreground m-0 mb-3" style={{ fontSize: "clamp(28px,3.4vw,46px)", letterSpacing: "0.18em" }}>
            YEMI KINGS STUDIOS
          </h1>
          <p className="font-body text-[14px] text-[hsl(var(--yk-muted))] m-0">
            Yemi Kings is a Photographer based in Lagos, Nigeria.
          </p>
        </div>

        {loading && (
          <div className="container-yk text-center py-20">
            <div className="inline-block w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            <p className="mt-4 font-body text-[11px] uppercase tracking-[0.24em] text-[hsl(var(--yk-muted))]">Loading gallery…</p>
          </div>
        )}

        {!loading && error && (
          <div className="container-yk text-center py-20">
            <p className="text-[hsl(var(--yk-muted))]">Couldn't load the gallery. Please refresh the page.</p>
          </div>
        )}

        {albums.length > 0 && (
        <div className="container-yk grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[clamp(20px,2.4vw,40px)] mb-24">
          {albums.map((a) => (
            <Link
              key={a.name}
              to={`/gallery/${slugify(a.name)}`}
              className="group no-underline block"
            >
              <div
                className="border border-white/10 overflow-hidden bg-[#0c0d12]"
                style={{ aspectRatio: "4/3" }}
              >
                {a.cover ? (
                  <img
                    src={a.cover}
                    alt={a.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="w-full h-full grid place-items-center text-[hsl(34_6%_38%)] text-[10px] uppercase tracking-[0.3em]">
                    Coming soon
                  </div>
                )}
              </div>
              <p className="font-body text-center mt-4 text-[12px] uppercase tracking-[0.24em] text-foreground transition-colors">
                {a.name} <span className="text-[hsl(var(--yk-muted))]">· {a.count}</span>
              </p>
            </Link>
          ))}
        </div>
        )}

        {/* All photos masonry */}
        {photos.length > 0 && (
          <div className="container-yk">
            <p className="yk-eyebrow mb-6 justify-center text-center">All photographs</p>
            <div className="columns-2 md:columns-3 lg:columns-4 gap-3 [column-fill:_balance]">
              {photos.slice(0, visibleCount).map((p) => (
                <Link
                  key={p.id}
                  to={p.collection ? `/gallery/${slugify(p.collection)}` : "/gallery"}
                  className="block mb-3 break-inside-avoid bg-[#0c0d12] overflow-hidden group"
                >
                  <img
                    src={p.image_url}
                    alt={p.title || p.collection || "Yemi Kings"}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </Link>
              ))}
            </div>
            {visibleCount < photos.length && (
              <p className="text-center mt-8 font-body text-[10px] uppercase tracking-[0.28em] text-[hsl(var(--yk-muted))]">
                Loading {photos.length - visibleCount} more…
              </p>
            )}
          </div>
        )}
      </main>
      <YkFooter />
    </div>
  );
}