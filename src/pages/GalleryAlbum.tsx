import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Heart, Download, Share2, Play, X, ChevronLeft, ChevronRight, Check, ArrowUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { slugify } from "@/lib/slug";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Photo = { id: string; image_url: string; title: string | null };

async function fetchBlob(url: string): Promise<Blob> {
  const res = await fetch(url, { mode: "cors" });
  if (!res.ok) throw new Error("download failed");
  return await res.blob();
}

function fileNameFromUrl(url: string, fallback: string) {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").pop() || fallback;
    return last.includes(".") ? last : `${fallback}.jpg`;
  } catch {
    return `${fallback}.jpg`;
  }
}

export default function GalleryAlbum() {
  const { slug } = useParams();
  const { toast } = useToast();
  const [album, setAlbum] = useState<string>("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [zipping, setZipping] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [shareMedia, setShareMedia] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    supabase
      .from("gallery_items")
      .select("id,collection,image_url,title,display_order,is_visible")
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .then(({ data }) => {
        const rows = (data ?? []) as any[];
        const match = rows.find((r) => slugify(r.collection ?? "") === slug);
        const name = match?.collection ?? "";
        setAlbum(name);
        const list = rows
          .filter((r) => (r.collection ?? "") === name && r.image_url)
          .map((r) => ({ id: r.id, image_url: r.image_url, title: r.title })) as Photo[];
        setPhotos(list);
        setLoading(false);
      });
  }, [slug]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const downloadOne = useCallback(async (p: Photo) => {
    try {
      const blob = await fetchBlob(p.image_url);
      saveAs(blob, fileNameFromUrl(p.image_url, p.title || "photo"));
    } catch {
      toast({ title: "Download failed", variant: "destructive" });
    }
  }, [toast]);

  const downloadZip = useCallback(async (list: Photo[]) => {
    if (!list.length) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      await Promise.all(list.map(async (p, i) => {
        try {
          const blob = await fetchBlob(p.image_url);
          zip.file(`${String(i + 1).padStart(3, "0")}_${fileNameFromUrl(p.image_url, p.title || `photo-${i+1}`)}`, blob);
        } catch { /* skip */ }
      }));
      const out = await zip.generateAsync({ type: "blob" });
      saveAs(out, `${album || "gallery"}.zip`);
    } finally {
      setZipping(false);
    }
  }, [album]);

  const openShare = (mediaUrl?: string) => {
    setShareUrl(window.location.href);
    setShareMedia(mediaUrl);
    setCopied(false);
    setShareOpen(true);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  const openWin = (url: string) => window.open(url, "_blank", "noopener,noreferrer,width=600,height=600");

  const shareTargets = (() => {
    const url = encodeURIComponent(shareUrl);
    const text = encodeURIComponent(album ? `${album} — Yemi Kings Studios` : "Yemi Kings Studios");
    const media = encodeURIComponent(shareMedia ?? "");
    return {
      messenger: `https://www.facebook.com/dialog/send?app_id=140586622674265&link=${url}&redirect_uri=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      email: `mailto:?subject=${text}&body=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      pinterest: `https://pinterest.com/pin/create/button/?url=${url}&media=${media}&description=${text}`,
      threads: `https://www.threads.net/intent/post?text=${text}%20${url}`,
    };
  })();

  const nativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ url: shareUrl, title: album });
      } else {
        await copyLink();
      }
    } catch { /* cancelled */ }
  };

  const heroImg = photos[0]?.image_url;
  const selectedList = useMemo(() => photos.filter((p) => selected.has(p.id)), [photos, selected]);

  // Lightbox keyboard nav
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? 0 : Math.max(0, i - 1)));
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? 0 : Math.min(photos.length - 1, i + 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, photos.length]);

  return (
    <div className="relative bg-background text-foreground min-h-screen">
      <SEO title={`${album || "Gallery"} — Yemi Kings`} path={`/gallery/${slug}`} image={heroImg} />
      <YkHeader />

      {/* Hero band */}
      <section className="relative h-[70vh] min-h-[420px] w-full overflow-hidden bg-[#0c0d12]">
        <Link
          to="/gallery"
          aria-label="Back to gallery"
          className="absolute top-24 left-4 z-20 inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/30 bg-black/40 text-white/80 hover:text-white hover:bg-black/70 transition no-underline"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        {heroImg && (
          <img src={heroImg} alt={album} className="absolute inset-0 w-full h-full object-cover opacity-70" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-background" />
        <div className="relative h-full flex flex-col items-center justify-center gap-6 text-center px-6">
          <h1 className="font-display text-foreground m-0" style={{ fontSize: "clamp(36px,5vw,72px)", letterSpacing: "0.06em" }}>
            {album.toUpperCase() || "GALLERY"}
          </h1>
          <a href="#grid" className="font-body text-[11px] uppercase tracking-[0.28em] text-foreground/90 px-6 py-3 border border-white/30 hover:bg-white/10 transition-colors no-underline">
            View Gallery
          </a>
          <p className="font-body text-[10px] uppercase tracking-[0.32em] text-[hsl(34_10%_70%)] mt-6">YEMI KINGS STUDIOS</p>
        </div>
      </section>

      {/* Title bar */}
      <div id="grid" className="container-yk py-8 flex items-center justify-between gap-4 border-b border-white/5">
        <div>
          <h2 className="font-body uppercase tracking-[0.2em] text-[13px] text-foreground m-0">{album}</h2>
          <p className="font-body text-[10px] uppercase tracking-[0.28em] text-[hsl(var(--yk-muted))] m-0 mt-1">YEMI KINGS STUDIOS</p>
        </div>
        <div className="flex items-center gap-1.5 text-foreground/80">
          <button className="p-2 hover:text-[hsl(var(--yk-red))]" aria-label="Favorite"><Heart className="h-[18px] w-[18px]" /></button>
          <button className="p-2 hover:text-foreground" aria-label="Download all" onClick={() => downloadZip(photos)} disabled={zipping || !photos.length}>
            <Download className="h-[18px] w-[18px]" />
          </button>
          <button className="p-2 hover:text-foreground" aria-label="Share" onClick={() => openShare()}><Share2 className="h-[18px] w-[18px]" /></button>
          <button className="p-2 hover:text-foreground" aria-label="Slideshow" onClick={() => photos.length && setLightbox(0)}>
            <Play className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* Grid */}
      <main className="container-yk py-10 pb-32">
        {loading ? (
          <p className="text-center text-[hsl(var(--yk-muted))] py-20">Loading…</p>
        ) : photos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[hsl(var(--yk-muted))] mb-4">No photos yet in this album.</p>
            <Link to="/gallery" className="font-body text-[11px] uppercase tracking-[0.24em] text-foreground underline">Back to galleries</Link>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3 [column-fill:_balance]">
            {photos.map((p, i) => {
              const isSel = selected.has(p.id);
              return (
                <figure key={p.id} className="relative mb-3 break-inside-avoid group bg-[#0c0d12] overflow-hidden">
                  <img
                    src={p.image_url}
                    alt={p.title || `${album} ${i + 1}`}
                    loading="lazy"
                    onClick={() => setLightbox(i)}
                    className="w-full h-auto block cursor-zoom-in transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSelect(p.id); }}
                    aria-label={isSel ? "Deselect" : "Select"}
                    className={`absolute top-2 left-2 w-6 h-6 rounded-full border flex items-center justify-center transition ${
                      isSel ? "bg-[hsl(var(--yk-red))] border-[hsl(var(--yk-red))] text-white" : "bg-black/40 border-white/60 text-transparent group-hover:text-white"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); downloadOne(p); }} className="p-1.5 rounded-full bg-black/50 hover:bg-black/80 text-white" aria-label="Download">
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); openShare(p.image_url); }} className="p-1.5 rounded-full bg-black/50 hover:bg-black/80 text-white" aria-label="Share">
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </figure>
              );
            })}
          </div>
        )}

        <div className="flex justify-center mt-16">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="font-body text-[10.5px] uppercase tracking-[0.3em] px-6 py-3 border border-white/20 hover:bg-white/5 inline-flex items-center gap-2"
          >
            <ArrowUp className="h-3.5 w-3.5" /> Back to top
          </button>
        </div>
      </main>

      {/* Selection action bar */}
      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-[rgba(12,13,18,0.95)] border border-white/15 backdrop-blur px-5 py-3 rounded-full shadow-2xl">
          <span className="font-body text-[12px] text-foreground">{selected.size} selected</span>
          <button
            onClick={() => downloadZip(selectedList)}
            disabled={zipping}
            className="font-body text-[11px] uppercase tracking-[0.18em] px-4 py-2 yk-cta-glow rounded-sm"
          >
            {zipping ? "Preparing…" : "Download selected"}
          </button>
          <button onClick={() => setSelected(new Set())} className="font-body text-[11px] uppercase tracking-[0.18em] text-[hsl(var(--yk-muted))] hover:text-foreground">
            Clear
          </button>
        </div>
      )}

      {/* Lightbox */}
      {lightbox !== null && photos[lightbox] && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightbox(null)}>
          <button onClick={(e) => { e.stopPropagation(); setLightbox(null); }} className="absolute top-4 right-4 p-2 text-white/80 hover:text-white" aria-label="Close">
            <X className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); downloadOne(photos[lightbox]); }}
            className="absolute top-4 right-16 p-2 text-white/80 hover:text-white"
            aria-label="Download"
          >
            <Download className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setLightbox((i) => (i! > 0 ? i! - 1 : i)); }}
            className="absolute left-4 p-2 text-white/80 hover:text-white"
            aria-label="Previous"
            disabled={lightbox === 0}
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <img
            src={photos[lightbox].image_url}
            alt={photos[lightbox].title || ""}
            className="max-h-[90vh] max-w-[92vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => { e.stopPropagation(); setLightbox((i) => (i! < photos.length - 1 ? i! + 1 : i)); }}
            className="absolute right-4 p-2 text-white/80 hover:text-white"
            aria-label="Next"
            disabled={lightbox === photos.length - 1}
          >
            <ChevronRight className="h-8 w-8" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 font-body text-[11px] uppercase tracking-[0.24em] text-white/70">
            {lightbox + 1} / {photos.length}
          </div>
        </div>
      )}

      <YkFooter />

      {/* Share modal */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="sm:max-w-md bg-background border-white/10">
          <DialogHeader>
            <DialogTitle className="font-body tracking-[0.24em] text-[13px] uppercase">Share</DialogTitle>
          </DialogHeader>

          <div className="flex items-stretch gap-0 mt-2">
            <input
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 bg-white/5 border border-white/10 px-3 text-[13px] text-foreground/90 outline-none truncate"
            />
            <button
              onClick={copyLink}
              className="px-5 text-[11px] uppercase tracking-[0.2em] bg-foreground text-background hover:opacity-90 transition"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-y-6 gap-x-2 mt-6">
            <ShareBtn label="Messenger" onClick={() => openWin(shareTargets.messenger)}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2C6.5 2 2 6.14 2 11.26c0 2.88 1.42 5.45 3.65 7.15V22l3.34-1.83c.89.25 1.84.38 2.81.38 5.5 0 10-4.14 10-9.26S17.5 2 12 2zm1.03 12.46l-2.55-2.72-4.97 2.72 5.47-5.81 2.61 2.72 4.91-2.72-5.47 5.81z"/></svg>
            </ShareBtn>
            <ShareBtn label="WhatsApp" onClick={() => openWin(shareTargets.whatsapp)}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.07 0C5.5 0 .17 5.33.17 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.31-1.65a11.9 11.9 0 0 0 5.76 1.47h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.46-8.44zM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.23-.37a9.84 9.84 0 0 1-1.52-5.27c0-5.46 4.45-9.9 9.9-9.9 2.65 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.45 9.9-9.91 9.9zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.22 5.12 4.52.72.31 1.27.5 1.7.64.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z"/></svg>
            </ShareBtn>
            <ShareBtn label="Facebook" onClick={() => openWin(shareTargets.facebook)}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M22.675 0H1.325C.593 0 0 .593 0 1.326v21.348C0 23.408.593 24 1.325 24H12.82v-9.294H9.692V11.08h3.128V8.413c0-3.1 1.894-4.788 4.659-4.788 1.325 0 2.464.099 2.795.143v3.24h-1.918c-1.504 0-1.795.715-1.795 1.763v2.31h3.587l-.467 3.625h-3.12V24h6.116c.73 0 1.323-.592 1.323-1.326V1.326C24 .593 23.407 0 22.675 0z"/></svg>
            </ShareBtn>
            <ShareBtn label="Email" onClick={() => { window.location.href = shareTargets.email; }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
            </ShareBtn>
            <ShareBtn label="X (Twitter)" onClick={() => openWin(shareTargets.twitter)}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </ShareBtn>
            <ShareBtn label="Pinterest" onClick={() => openWin(shareTargets.pinterest)}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.137.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0"/></svg>
            </ShareBtn>
            <ShareBtn label="Threads" onClick={() => openWin(shareTargets.threads)}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M17.6 11.07c-.09-.04-.18-.08-.27-.12-.16-2.93-1.76-4.6-4.45-4.62h-.04c-1.6 0-2.94.69-3.76 1.93l1.48 1.01c.61-.92 1.57-1.12 2.28-1.12h.02c.88.01 1.55.27 1.98.77.32.37.53.87.64 1.51-.79-.13-1.65-.18-2.56-.13-2.59.15-4.25 1.66-4.14 3.76.06 1.07.59 1.98 1.5 2.57.77.5 1.76.74 2.79.69 1.36-.07 2.42-.59 3.17-1.55.57-.72.93-1.66 1.09-2.84.65.39 1.13.91 1.4 1.53.45 1.06.48 2.81-.94 4.22-1.24 1.24-2.74 1.78-5 1.79-2.51-.02-4.4-.82-5.63-2.39-1.15-1.46-1.75-3.58-1.77-6.28.02-2.7.62-4.81 1.77-6.28C6.45 3.97 8.34 3.17 10.85 3.15c2.53.02 4.46.83 5.73 2.4.62.78 1.09 1.75 1.4 2.89l1.78-.48c-.37-1.4-.96-2.6-1.76-3.6C16.36 2.32 14 1.31 10.86 1.29h-.01c-3.14.02-5.47 1.03-6.95 3.01C2.58 6.05 1.91 8.51 1.89 11.49v.02c.02 2.98.69 5.44 1.99 7.2 1.47 1.97 3.8 2.98 6.95 3h.02c2.78-.02 4.74-.74 6.36-2.36 2.11-2.11 2.05-4.76 1.36-6.39-.5-1.16-1.45-2.1-2.74-2.71-.07-.06-.15-.13-.23-.18z"/></svg>
            </ShareBtn>
            <ShareBtn label="More" onClick={nativeShare}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
            </ShareBtn>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ShareBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-2 group">
      <span className="w-12 h-12 rounded-full bg-white/10 group-hover:bg-white/20 text-foreground flex items-center justify-center transition">
        {children}
      </span>
      <span className="text-[11px] text-foreground/80">{label}</span>
    </button>
  );
}