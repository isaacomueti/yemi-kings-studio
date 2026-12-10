import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, Images, Loader2, Search } from "lucide-react";

const KINDS = [
  "all",
  "misc",
  "royalty",
  "editorial",
  "magazine",
  "catwalk-presence",
  "creative-direction",
  "fashion-styling",
  "pageant-production",
  "page-bg",
];

interface Asset {
  id: string;
  url: string;
  title: string | null;
  kind: string;
  mime_type: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** If true, only one image can be selected at a time */
  single?: boolean;
  onSelect: (urls: string[]) => void;
}

export function MediaLibraryPicker({ open, onClose, single = false, onSelect }: Props) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);
  const [kind, setKind] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    const q = supabase
      .from("media_assets")
      .select("id,url,title,kind,mime_type")
      .eq("is_hidden", false)
      .order("created_at", { ascending: false })
      .limit(200);
    const { data } = kind === "all" ? await q : await q.eq("kind", kind);
    setAssets((data ?? []) as Asset[]);
    setLoading(false);
  }, [kind]);

  useEffect(() => {
    if (open) {
      setSelected(new Set());
      load();
    }
  }, [open, load]);

  const filtered = assets.filter((a) => {
    const isImage = !a.mime_type || a.mime_type.startsWith("image/");
    if (!isImage) return false;
    if (!search.trim()) return true;
    return (a.title ?? "").toLowerCase().includes(search.toLowerCase());
  });

  const toggle = (url: string) => {
    if (single) {
      setSelected(new Set([url]));
      return;
    }
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(url) ? next.delete(url) : next.add(url);
      return next;
    });
  };

  const confirm = () => {
    onSelect(Array.from(selected));
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col gap-0 p-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Images className="h-4 w-4 text-primary" />
            Media Library
          </DialogTitle>
          <div className="flex gap-2 mt-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                className="pl-8 h-8 text-sm"
                placeholder="Search by name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger className="w-44 h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KINDS.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k === "all" ? "All categories" : k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </DialogHeader>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-20 text-sm">
              No images found.
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
              {filtered.map((a) => {
                const isSel = selected.has(a.url);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggle(a.url)}
                    className={`relative group aspect-square rounded overflow-hidden border-2 transition-all focus:outline-none ${
                      isSel
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-transparent hover:border-primary/40"
                    }`}
                  >
                    <img
                      src={a.url}
                      alt={a.title ?? ""}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {/* Selection overlay */}
                    {isSel && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3.5 w-3.5 text-primary-foreground" />
                        </div>
                      </div>
                    )}
                    {/* Hover label */}
                    {a.title && (
                      <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] px-1 py-0.5 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                        {a.title}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="px-5 py-3 border-t border-border shrink-0 flex items-center justify-between sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {selected.size > 0
              ? `${selected.size} image${selected.size > 1 ? "s" : ""} selected`
              : single
              ? "Click an image to select it"
              : "Click images to select (multi-select)"}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" disabled={selected.size === 0} onClick={confirm}>
              {single ? "Use image" : `Add ${selected.size || ""} image${selected.size !== 1 ? "s" : ""}`}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
