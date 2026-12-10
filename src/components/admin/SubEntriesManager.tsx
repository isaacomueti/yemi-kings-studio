import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Pencil, Plus, Trash2, X, ArrowUp, ArrowDown } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export type SubParentType = "editorial" | "magazine" | "article" | "royalty" | "discipline";

interface SubEntry {
  id: string;
  parent_type: SubParentType;
  parent_id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  content: any | null;
  gallery_urls: string[] | null;
  display_order: number;
  display_date: string | null;
  published: boolean;
  published_at: string | null;
}

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const toLocalInput = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

interface Props {
  parentType: SubParentType;
  parentId?: string;
}

export function SubEntriesManager({ parentType, parentId }: Props) {
  const [items, setItems] = useState<SubEntry[]>([]);
  const [editing, setEditing] = useState<(Partial<SubEntry> & { id?: string }) | null>(null);
  const [open, setOpen] = useState(false);

  const empty: Partial<SubEntry> = {
    parent_type: parentType,
    parent_id: parentId,
    slug: "", title: "", excerpt: "", cover_url: "",
    content: null, gallery_urls: [], display_order: 0,
    display_date: null, published: false,
  };

  const load = async () => {
    if (!parentId) return setItems([]);
    const { data } = await supabase
      .from("sub_entries")
      .select("*")
      .eq("parent_type", parentType)
      .eq("parent_id", parentId)
      .order("display_order");
    setItems((data ?? []) as any);
  };
  useEffect(() => { load(); }, [parentId, parentType]);

  if (!parentId) {
    return (
      <div className="border border-dashed border-border rounded p-4 text-sm text-muted-foreground">
        Save this entry first to add sub-pages.
      </div>
    );
  }

  const save = async () => {
    if (!editing) return;
    const slug = editing.slug || slugify(editing.title || "");
    if (!slug || !editing.title) return toast({ title: "Title required", variant: "destructive" });
    const payload: any = {
      parent_type: parentType,
      parent_id: parentId,
      slug,
      title: editing.title,
      excerpt: editing.excerpt || null,
      cover_url: editing.cover_url || null,
      content: editing.content || null,
      gallery_urls: (editing.gallery_urls ?? []).filter(Boolean),
      display_order: Number(editing.display_order || 0),
      display_date: editing.display_date || null,
      published: !!editing.published,
      published_at: editing.published ? (editing.published_at || new Date().toISOString()) : null,
    };
    const res = editing.id
      ? await supabase.from("sub_entries").update(payload).eq("id", editing.id)
      : await supabase.from("sub_entries").insert(payload);
    if (res.error) return toast({ title: "Save failed", description: res.error.message, variant: "destructive" });
    toast({ title: "Sub-page saved" });
    setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this sub-page?")) return;
    await supabase.from("sub_entries").delete().eq("id", id);
    load();
  };

  const moveImg = (i: number, dir: -1 | 1) => {
    const arr = [...(editing?.gallery_urls ?? [])];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setEditing({ ...editing, gallery_urls: arr });
  };
  const removeImg = (i: number) => {
    const arr = [...(editing?.gallery_urls ?? [])];
    arr.splice(i, 1);
    setEditing({ ...editing, gallery_urls: arr });
  };

  return (
    <div className="border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Sub-pages</p>
          <p className="text-xs text-muted-foreground">Nested entries shown on this item's detail page.</p>
        </div>
        <Button size="sm" type="button" onClick={() => { setEditing({ ...empty }); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add sub-page
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">No sub-pages yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2">
              {s.cover_url && <img src={s.cover_url} className="w-10 h-10 object-cover rounded" alt="" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{s.title}</p>
                <p className="text-xs text-muted-foreground">
                  /{s.slug} · order {s.display_order} · {s.published ? "published" : "draft"}
                </p>
              </div>
              <Button size="icon" variant="ghost" type="button" onClick={() => { setEditing(s); setOpen(true); }}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" type="button" onClick={() => remove(s.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Edit sub-page" : "New sub-page"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Title</Label>
                  <Input value={editing.title ?? ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value, slug: editing.slug || slugify(e.target.value) })} />
                </div>
                <div>
                  <Label>Slug</Label>
                  <Input value={editing.slug ?? ""} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Excerpt</Label>
                <Textarea rows={2} value={editing.excerpt ?? ""} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
              </div>
              <div>
                <Label>Cover image</Label>
                {editing.cover_url && <img src={editing.cover_url} className="w-32 h-20 object-cover rounded border mt-2 mb-2" alt="" />}
                <Input value={editing.cover_url ?? ""} onChange={(e) => setEditing({ ...editing, cover_url: e.target.value })} placeholder="Paste URL or upload below" />
                <div className="mt-2">
                  <MediaUploader kind="sub-entry" multiple={false} showPreview={false}
                    label="Upload cover from device"
                    onUploaded={(urls) => urls[0] && setEditing({ ...editing, cover_url: urls[0] })} />
                </div>
              </div>
              <div>
                <Label>Body (rich)</Label>
                <RichTextEditor value={editing.content} onChange={(json) => setEditing({ ...editing, content: json })} placeholder="Write the sub-page…" minHeight={240} />
              </div>
              <div>
                <Label>Gallery — upload multiple</Label>
                <MediaUploader kind="sub-entry" multiple showPreview={false}
                  onUploaded={(urls) => setEditing({ ...editing, gallery_urls: [...(editing.gallery_urls ?? []), ...urls] })} />
                {(editing.gallery_urls ?? []).length > 0 && (
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-2 mt-3">
                    {(editing.gallery_urls ?? []).map((u, i) => (
                      <div key={u + i} className="relative aspect-square border rounded overflow-hidden group">
                        <img src={u} className="w-full h-full object-cover" alt="" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                          <button type="button" onClick={() => moveImg(i, -1)} className="p-1 bg-background rounded"><ArrowUp className="h-3 w-3" /></button>
                          <button type="button" onClick={() => moveImg(i, 1)} className="p-1 bg-background rounded"><ArrowDown className="h-3 w-3" /></button>
                          <button type="button" onClick={() => removeImg(i)} className="p-1 bg-destructive text-destructive-foreground rounded"><X className="h-3 w-3" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3 items-end">
                <div>
                  <Label>Display order</Label>
                  <Input type="number" value={editing.display_order ?? 0} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} />
                </div>
                <div>
                  <Label>Display date (override)</Label>
                  <Input type="datetime-local" value={toLocalInput(editing.display_date)} onChange={(e) => setEditing({ ...editing, display_date: fromLocalInput(e.target.value) })} />
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={!!editing.published} onCheckedChange={(v) => setEditing({ ...editing, published: v })} />
                  <Label>Published</Label>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { toLocalInput, fromLocalInput };
