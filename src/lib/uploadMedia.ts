import { supabase } from "@/integrations/supabase/client";

export interface UploadOptions {
  kind?: string;
  folderId?: string | null;
  ownerType?: string | null;
  ownerId?: string | null;
  onProgress?: (done: number, total: number) => void;
}

export interface UploadedAsset {
  id: string;
  url: string;
  storage_path: string;
  mime_type?: string | null;
  kind?: string | null;
}

async function dimsForFile(file: Blob, type: string): Promise<{ w?: number; h?: number }> {
  if (!type.startsWith("image/")) return {};
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => resolve({});
    img.src = URL.createObjectURL(file);
  });
}

const MAX_DIM = 2400;
const SKIP_BYTES = 600 * 1024;

async function maybeDownscale(file: File): Promise<{ blob: Blob; name: string; type: string }> {
  // Videos and non-images are passed through untouched.
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return { blob: file, name: file.name, type: file.type };
  }
  if (file.size < SKIP_BYTES) return { blob: file, name: file.name, type: file.type };
  try {
    const bmp = await createImageBitmap(file);
    const longest = Math.max(bmp.width, bmp.height);
    if (longest <= MAX_DIM) {
      bmp.close?.();
      return { blob: file, name: file.name, type: file.type };
    }
    const scale = MAX_DIM / longest;
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob: Blob = await new Promise((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/jpeg", 0.82)
    );
    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return { blob, name, type: "image/jpeg" };
  } catch {
    return { blob: file, name: file.name, type: file.type };
  }
}

function inferKind(mime: string, fallback: string) {
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("image/")) return fallback || "image";
  return fallback || "misc";
}

export async function uploadOne(file: File, opts: UploadOptions = {}): Promise<UploadedAsset> {
  const userRes = await supabase.auth.getUser();
  const uid = userRes.data.user?.id;
  const { blob, name, type } = await maybeDownscale(file);
  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const kind = inferKind(type, opts.kind ?? "misc");
  const path = `${uid}/${kind}/${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}_${safeName}`;
  const { error } = await supabase.storage.from("gallery").upload(path, blob, {
    cacheControl: "3600",
    upsert: false,
    contentType: type,
  });
  if (error) throw error;
  const { data: pub } = supabase.storage.from("gallery").getPublicUrl(path);
  const dims = await dimsForFile(blob, type);
  const { data, error: insErr } = await supabase
    .from("media_assets")
    .insert({
      folder_id: opts.folderId ?? null,
      kind,
      owner_type: opts.ownerType ?? null,
      owner_id: opts.ownerId ?? null,
      storage_path: path,
      url: pub.publicUrl,
      mime_type: type,
      size_bytes: blob.size,
      width: dims.w,
      height: dims.h,
      title: file.name,
      created_by: uid,
    })
    .select("id,url,storage_path,mime_type,kind")
    .single();
  if (insErr) throw insErr;
  return data as UploadedAsset;
}

export async function uploadMany(
  files: File[],
  opts: UploadOptions = {},
  concurrency = 6
): Promise<UploadedAsset[]> {
  const out: UploadedAsset[] = [];
  let done = 0;
  let i = 0;
  async function worker() {
    while (i < files.length) {
      const idx = i++;
      try {
        const r = await uploadOne(files[idx], opts);
        out.push(r);
      } catch (e) {
        console.error("upload failed", files[idx].name, e);
      } finally {
        done++;
        opts.onProgress?.(done, files.length);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, worker));
  return out;
}
