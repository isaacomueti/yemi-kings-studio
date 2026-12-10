import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { uploadMany } from "@/lib/uploadMedia";
import { Eye, EyeOff, Trash2, Upload, FolderPlus, Loader2 } from "lucide-react";

const KINDS = [
  "misc",
  "work",
  "portrait",
  "hero",
  "page-bg",
];

interface Asset {
  id: string;
  url: string;
  title: string | null;
  caption: string | null;
  kind: string;
  is_hidden: boolean;
  owner_type: string | null;
  owner_id: string | null;
  display_order: number;
  mime_type: string | null;
}

interface Royalty { id: string; name: string; }

export default function AdminMedia() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [royalties, setRoyalties] = useState<Royalty[]>([]);
  const [filterKind, setFilterKind] = useState<string>("all");
  const [uploadKind, setUploadKind] = useState<string>("misc");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const q = supabase.from("media_assets").select("*").order("created_at", { ascending: false });
    const { data } = filterKind === "all" ? await q : await q.eq("kind", filterKind);
    setAssets((data ?? []) as Asset[]);
    setLoading(false);
  }, [filterKind]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    supabase
      .from("hall_of_fame_queens")
      .select("id,name")
      .order("display_order")
      .then(({ data }) => setRoyalties((data ?? []) as Royalty[]));
  }, []);

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploading(true);
    setProgress({ done: 0, total: files.length });
    try {
      await uploadMany(Array.from(files), {
        kind: uploadKind,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      toast({ title: `Uploaded ${files.length} file(s)` });
      load();
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const toggleHidden = async (a: Asset) => {
    await supabase.from("media_assets").update({ is_hidden: !a.is_hidden }).eq("id", a.id);
    load();
  };

  const remove = async (a: Asset) => {
    if (!confirm(`Delete ${a.title}?`)) return;
    await supabase.from("media_assets").delete().eq("id", a.id);
    load();
  };

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const bulkAssignRoyalty = async (royaltyId: string) => {
    if (!selected.size) return;
    await supabase
      .from("media_assets")
      .update({ owner_type: "royalty", owner_id: royaltyId })
      .in("id", Array.from(selected));
    toast({ title: `Assigned ${selected.size} item(s)` });
    setSelected(new Set());
    load();
  };

  const bulkSetKind = async (kind: string) => {
    if (!selected.size) return;
    await supabase.from("media_assets").update({ kind }).in("id", Array.from(selected));
    toast({ title: `Moved ${selected.size} item(s) to ${kind}` });
    setSelected(new Set());
    load();
  };

  const bulkDelete = async () => {
    if (!selected.size || !confirm(`Delete ${selected.size} item(s)?`)) return;
    await supabase.from("media_assets").delete().in("id", Array.from(selected));
    setSelected(new Set());
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl text-foreground">Media Library</h1>
          <p className="text-muted-foreground mt-1">
            Bulk upload, organize, and assign images and videos.
          </p>
        </div>
      </div>

      {/* Upload bar */}
      <div className="bg-card border border-border rounded-lg p-4 mb-6 space-y-3">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <Label className="text-xs">Upload to category</Label>
            <Select value={uploadKind} onValueChange={setUploadKind}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {KINDS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <Button
              variant="gold"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="flex-1"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload files
            </Button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button
              variant="outline"
              disabled={uploading}
              onClick={() => folderRef.current?.click()}
              className="flex-1"
            >
              <FolderPlus className="h-4 w-4 mr-2" />
              Upload folder
            </Button>
            <input
              ref={folderRef}
              type="file"
              multiple
              {...({ webkitdirectory: "" } as any)}
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
        </div>
        {uploading && (
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Uploading {progress.done} / {progress.total}…
          </div>
        )}
      </div>

      {/* Filters + bulk actions */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Label className="text-xs">Filter</Label>
          <Select value={filterKind} onValueChange={setFilterKind}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {KINDS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {selected.size > 0 && (
          <>
            <span className="text-xs text-muted-foreground">{selected.size} selected</span>
            <Select onValueChange={bulkSetKind}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Move to category…" /></SelectTrigger>
              <SelectContent>
                {KINDS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select onValueChange={bulkAssignRoyalty}>
              <SelectTrigger className="w-56"><SelectValue placeholder="Assign to royalty…" /></SelectTrigger>
              <SelectContent>
                {royalties.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="destructive" size="sm" onClick={bulkDelete}>
              <Trash2 className="h-4 w-4 mr-1" />Delete
            </Button>
          </>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : assets.length === 0 ? (
        <p className="text-muted-foreground text-center py-20">No media yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {assets.map((a) => {
            const isVideo = a.mime_type?.startsWith("video/");
            const isSel = selected.has(a.id);
            return (
              <div
                key={a.id}
                className={`relative group bg-card border rounded overflow-hidden ${
                  isSel ? "border-primary ring-2 ring-primary/40" : "border-border"
                } ${a.is_hidden ? "opacity-50" : ""}`}
              >
                <div className="absolute top-2 left-2 z-10">
                  <Checkbox checked={isSel} onCheckedChange={() => toggleSelect(a.id)} />
                </div>
                <div className="aspect-square bg-muted">
                  {isVideo ? (
                    <video src={a.url} className="w-full h-full object-cover" muted />
                  ) : (
                    <img src={a.url} alt={a.title ?? ""} className="w-full h-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="p-2 text-xs">
                  <p className="truncate text-foreground">{a.title}</p>
                  <p className="text-muted-foreground">{a.kind}</p>
                </div>
                <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => toggleHidden(a)}
                    className="p-1.5 bg-background/90 rounded hover:bg-background"
                    title={a.is_hidden ? "Show" : "Hide"}
                  >
                    {a.is_hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => remove(a)}
                    className="p-1.5 bg-destructive/90 text-destructive-foreground rounded hover:bg-destructive"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
