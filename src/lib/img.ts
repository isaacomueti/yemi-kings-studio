// Lightweight helper for serving Supabase Storage images via the on-the-fly
// render endpoint. Falls back to the original URL for non-storage assets.

interface Opts {
  w?: number;
  h?: number;
  q?: number;
  resize?: "cover" | "contain" | "fill";
}

export function imgUrl(url?: string | null, opts: Opts = {}): string {
  if (!url) return "";
  // Only transform Supabase storage public URLs
  const marker = "/storage/v1/object/public/";
  const i = url.indexOf(marker);
  if (i === -1) return url;
  const base = url.slice(0, i);
  const rest = url.slice(i + marker.length); // bucket/path
  const params = new URLSearchParams();
  if (opts.w) params.set("width", String(opts.w));
  if (opts.h) params.set("height", String(opts.h));
  params.set("quality", String(opts.q ?? 75));
  // Default to "contain" so we never crop server-side. Callers can opt into
  // cover/fill explicitly when they truly want cropping (e.g. hero banners).
  params.set("resize", opts.resize ?? "contain");
  return `${base}/storage/v1/render/image/public/${rest}?${params.toString()}`;
}
