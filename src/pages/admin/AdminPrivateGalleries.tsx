import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Copy, ExternalLink, Upload, Loader2, Images, X } from "lucide-react";
import { Link } from "react-router-dom";

type Gallery = {
  id: string; title: string; slug: string; cover_url: string | null;
  owner_email: string | null; created_at: string;
};
type GalleryItem = { id: string; image_url: string; display_order: number };

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}
function randomPwd(len = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(len))).map((b) => chars[b % chars.length]).join("");
}

export default function AdminPrivateGalleries() {
  const { toast } = useToast();
  const [list, setList] = useState<Gallery[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("");
  const [password, setPassword] = useState(randomPwd());
  const [files, setFiles] = useState<File[]>([]);
  const [manageId, setManageId] = useState<string | null>(null);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [addingMore, setAddingMore] = useState(false);

  const refresh = async () => {
    const { data } = await supabase.from("private_galleries").select("*").order("created_at", { ascending: false });
    setList((data ?? []) as Gallery[]);
  };
  useEffect(() => { refresh(); }, []);

  const loadItems = async (gid: string) => {
    const { data } = await supabase
      .from("private_gallery_items")
      .select("id,image_url,display_order")
      .eq("gallery_id", gid)
      .order("display_order");
    setItems((data ?? []) as GalleryItem[]);
  };

  const openManage = async (g: Gallery) => {
    setManageId(g.id);
    await loadItems(g.id);
  };

  const pathFromUrl = (url: string): string | null => {
    const m = url.match(/\/storage\/v1\/object\/public\/gallery\/(.+)$/);
    return m ? m[1] : null;
  };

  const deleteItem = async (it: GalleryItem) => {
    if (!confirm("Delete this photo?")) return;
    const path = pathFromUrl(it.image_url);
    if (path) await supabase.storage.from("gallery").remove([path]);
    await supabase.from("private_gallery_items").delete().eq("id", it.id);
    if (manageId) loadItems(manageId);
  };

  const addMore = async (fl: FileList | null) => {
    if (!fl || !manageId) return;
    setAddingMore(true);
    try {
      const rows: any[] = [];
      for (let i = 0; i < fl.length; i++) {
        const f = fl[i];
        const path = `private/${manageId}/${Date.now()}-${i}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error } = await supabase.storage.from("gallery").upload(path, f);
        if (error) throw error;
        const { data: pub } = supabase.storage.from("gallery").getPublicUrl(path);
        rows.push({ gallery_id: manageId, image_url: pub.publicUrl, display_order: items.length + i });
      }
      await supabase.from("private_gallery_items").insert(rows);
      toast({ title: `${fl.length} photo(s) added` });
      loadItems(manageId);
    } catch (e) {
      toast({ title: (e as Error).message, variant: "destructive" });
    } finally {
      setAddingMore(false);
    }
  };

  const createGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !password || files.length === 0) {
      toast({ title: "Add title, password, and at least one image", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const slug = `${slugify(title)}-${Math.random().toString(36).slice(2, 7)}`;
      // Insert with placeholder hash, then call edge function to compute real hash and update
      const { data: created, error } = await supabase
        .from("private_galleries").insert({ title, slug, password_hash: "pending", owner_email: owner || null }).select().single();
      if (error || !created) throw error;

      const { data: hashRes, error: he } = await supabase.functions.invoke("hash-gallery-password", {
        body: { gallery_id: created.id, password },
      });
      if (he || (hashRes as any)?.error) throw new Error((hashRes as any)?.error ?? he?.message);

      await supabase.from("private_galleries").update({ password_hash: (hashRes as any).hash }).eq("id", created.id);

      // Upload images to existing 'gallery' bucket under private/<id>/
      const items: { gallery_id: string; image_url: string; display_order: number }[] = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const path = `private/${created.id}/${Date.now()}-${i}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: ue } = await supabase.storage.from("gallery").upload(path, f, { upsert: false });
        if (ue) throw ue;
        const { data: pub } = supabase.storage.from("gallery").getPublicUrl(path);
        items.push({ gallery_id: created.id, image_url: pub.publicUrl, display_order: i });
      }
      await supabase.from("private_gallery_items").insert(items);
      if (items[0]) await supabase.from("private_galleries").update({ cover_url: items[0].image_url }).eq("id", created.id);

      const link = `${window.location.origin}/private/${slug}`;
      await navigator.clipboard.writeText(`${link}\nPassword: ${password}`).catch(() => {});
      toast({ title: "Gallery created", description: "Link + password copied to clipboard." });
      setOpen(false); setTitle(""); setOwner(""); setPassword(randomPwd()); setFiles([]);
      refresh();
    } catch (e) {
      toast({ title: "Failed to create", description: (e as Error).message, variant: "destructive" });
    } finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this gallery AND all its photos?")) return;
    const { data: gitems } = await supabase
      .from("private_gallery_items").select("image_url").eq("gallery_id", id);
    const paths = (gitems ?? [])
      .map((r: any) => pathFromUrl(r.image_url))
      .filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from("gallery").remove(paths);
    await supabase.from("private_gallery_items").delete().eq("gallery_id", id);
    await supabase.from("private_galleries").delete().eq("id", id);
    refresh();
    toast({ title: "Gallery deleted" });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Private Galleries</h1>
          <p className="text-sm text-muted-foreground">Password-protected shareable albums for individual owners.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" /> New Private Gallery</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>New private gallery</DialogTitle></DialogHeader>
            <form onSubmit={createGallery} className="space-y-4">
              <div><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Smith Wedding" /></div>
              <div><Label>Owner email (optional)</Label><Input value={owner} onChange={(e) => setOwner(e.target.value)} type="email" placeholder="owner@example.com" /></div>
              <div>
                <Label>Password</Label>
                <div className="flex gap-2">
                  <Input value={password} onChange={(e) => setPassword(e.target.value)} />
                  <Button type="button" variant="outline" onClick={() => setPassword(randomPwd())}>Random</Button>
                </div>
              </div>
              <div>
                <Label>Photos</Label>
                <Input type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
                {files.length > 0 && <p className="text-xs text-muted-foreground mt-1">{files.length} file(s) selected</p>}
              </div>
              <Button type="submit" disabled={busy} className="w-full gap-2">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {busy ? "Creating…" : "Create gallery"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3">
        {list.length === 0 && <p className="text-center text-muted-foreground py-12">No private galleries yet.</p>}
        {list.map((g) => {
          const url = `${window.location.origin}/private/${g.slug}`;
          return (
            <div key={g.id} className="flex items-center gap-4 border border-border rounded p-3 bg-card">
              {g.cover_url && <img src={g.cover_url} alt="" className="h-16 w-16 object-cover rounded" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{g.title}</p>
                <p className="text-xs text-muted-foreground truncate">{url}</p>
                {g.owner_email && <p className="text-xs text-muted-foreground">Owner: {g.owner_email}</p>}
              </div>
              <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(url); toast({ title: "Link copied" }); }}><Copy className="h-4 w-4" /></Button>
              <Link to={`/private/${g.slug}`} target="_blank"><Button size="sm" variant="ghost"><ExternalLink className="h-4 w-4" /></Button></Link>
              <Button size="sm" variant="ghost" onClick={() => openManage(g)}><Images className="h-4 w-4" /></Button>
              <Button size="sm" variant="ghost" onClick={() => remove(g.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          );
        })}
      </div>

      <Dialog open={!!manageId} onOpenChange={(o) => !o && setManageId(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Manage photos</DialogTitle></DialogHeader>
          <label className="inline-flex items-center gap-2 cursor-pointer border border-border rounded px-4 py-2 hover:bg-muted/30 mb-4">
            {addingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span>Add more photos</span>
            <input type="file" multiple accept="image/*" hidden onChange={(e) => addMore(e.target.files)} />
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {items.map((it) => (
              <div key={it.id} className="relative group aspect-square bg-muted">
                <img src={it.image_url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => deleteItem(it)}
                  className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded opacity-0 group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {items.length === 0 && <p className="col-span-full text-center text-muted-foreground py-8">No photos.</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}