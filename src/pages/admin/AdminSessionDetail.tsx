import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, CheckCircle2, Loader2, Trash2 } from "lucide-react";

type Session = any;
type Preview = { id: string; original_path: string; display_order: number };
type Final = { id: string; storage_path: string | null; image_url: string; display_order: number };

export default function AdminSessionDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [finals, setFinals] = useState<Final[]>([]);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [finalUrls, setFinalUrls] = useState<Record<string, string>>({});
  const [selections, setSelections] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadingFinals, setUploadingFinals] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data: s } = await supabase.from("client_sessions").select("*").eq("id", id).single();
    setSession(s);
    const { data: p } = await supabase.from("session_previews").select("*").eq("session_id", id).order("display_order");
    setPreviews((p ?? []) as Preview[]);
    const { data: f } = await supabase.from("session_finals").select("*").eq("session_id", id).order("display_order");
    setFinals((f ?? []) as Final[]);
    const { data: sel } = await supabase.from("session_selections").select("preview_id").eq("session_id", id);
    setSelections((sel ?? []).map((x: any) => x.preview_id));
    // signed URLs
    const purls: Record<string, string> = {};
    for (const pr of p ?? []) {
      const { data: signed } = await supabase.storage.from("session-media").createSignedUrl(pr.original_path, 3600);
      if (signed?.signedUrl) purls[pr.id] = signed.signedUrl;
    }
    setPreviewUrls(purls);
    const furls: Record<string, string> = {};
    for (const fi of f ?? []) {
      if (fi.storage_path) {
        const { data: signed } = await supabase.storage.from("session-media").createSignedUrl(fi.storage_path, 3600);
        if (signed?.signedUrl) furls[fi.id] = signed.signedUrl;
      } else if (fi.image_url) furls[fi.id] = fi.image_url;
    }
    setFinalUrls(furls);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const uploadPreviews = async (files: FileList | null) => {
    if (!files || !session) return;
    setUploading(true);
    try {
      const rows: any[] = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const path = `${session.id}/previews/${Date.now()}-${i}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error } = await supabase.storage.from("session-media").upload(path, f);
        if (error) throw error;
        rows.push({ session_id: session.id, original_path: path, preview_url: path, display_order: previews.length + i });
      }
      await supabase.from("session_previews").insert(rows);
      if (session.status === "created") {
        await supabase.from("client_sessions").update({ status: "previews_ready" }).eq("id", session.id);
      }
      toast({ title: `${files.length} preview(s) uploaded` });
      load();
    } catch (e) { toast({ title: (e as Error).message, variant: "destructive" }); }
    finally { setUploading(false); }
  };

  const uploadFinals = async (files: FileList | null) => {
    if (!files || !session) return;
    setUploadingFinals(true);
    try {
      const rows: any[] = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const path = `${session.id}/finals/${Date.now()}-${i}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error } = await supabase.storage.from("session-media").upload(path, f);
        if (error) throw error;
        rows.push({ session_id: session.id, storage_path: path, image_url: path, display_order: finals.length + i });
      }
      await supabase.from("session_finals").insert(rows);
      toast({ title: `${files.length} final(s) uploaded` });
      load();
    } catch (e) { toast({ title: (e as Error).message, variant: "destructive" }); }
    finally { setUploadingFinals(false); }
  };

  const approve = async () => {
    setBusy(true);
    await supabase.from("client_sessions").update({ status: "approved" }).eq("id", session.id);
    toast({ title: "Selection approved" });
    setBusy(false); load();
  };
  const deliver = async () => {
    setBusy(true);
    await supabase.from("client_sessions").update({ status: "delivered" }).eq("id", session.id);
    toast({ title: "Marked delivered — client will see finals" });
    setBusy(false); load();
  };
  const deletePreview = async (pid: string) => {
    if (!confirm("Delete preview?")) return;
    const row = previews.find((p) => p.id === pid);
    if (row?.original_path) {
      await supabase.storage.from("session-media").remove([row.original_path]);
    }
    await supabase.from("session_previews").delete().eq("id", pid);
    load();
  };
  const deleteFinal = async (fid: string) => {
    if (!confirm("Delete final?")) return;
    const row = finals.find((f) => f.id === fid);
    if (row?.storage_path) {
      await supabase.storage.from("session-media").remove([row.storage_path]);
    }
    await supabase.from("session_finals").delete().eq("id", fid);
    load();
  };
  const clearAllPreviews = async () => {
    if (!previews.length || !confirm(`Delete all ${previews.length} previews?`)) return;
    const paths = previews.map((p) => p.original_path).filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from("session-media").remove(paths);
    await supabase.from("session_previews").delete().eq("session_id", session.id);
    load();
  };
  const clearAllFinals = async () => {
    if (!finals.length || !confirm(`Delete all ${finals.length} finals?`)) return;
    const paths = finals.map((f) => f.storage_path).filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from("session-media").remove(paths);
    await supabase.from("session_finals").delete().eq("session_id", session.id);
    load();
  };

  if (!session) return <div className="p-12 text-center text-muted-foreground">Loading…</div>;

  const total = session.pricing_mode === "per_photo"
    ? selections.length * Number(session.per_photo_price ?? 0)
    : session.tiers?.[session.selected_tier_index ?? 0]?.price ?? 0;

  return (
    <div>
      <Link to="/admin/sessions" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"><ArrowLeft className="h-4 w-4" /> All sessions</Link>
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="font-display text-3xl">{session.title}</h1>
          <p className="text-sm text-muted-foreground">{session.client_name ? `${session.client_name} · ` : ""}{session.client_email}</p>
          <p className="text-xs text-muted-foreground mt-1">Status: <span className="uppercase tracking-[0.2em]">{session.status.replace(/_/g, " ")}</span></p>
        </div>
        <div className="flex gap-2">
          {session.status === "selection_submitted" && <Button onClick={approve} disabled={busy}><CheckCircle2 className="h-4 w-4 mr-2" /> Approve selection</Button>}
          {session.status === "approved" && <Button onClick={deliver} disabled={busy || finals.length === 0}>Mark as delivered</Button>}
        </div>
      </div>

      <section className="mb-10">
        <h2 className="font-display text-xl mb-2">Previews ({previews.length})</h2>
        <p className="text-xs text-muted-foreground mb-3">Low-quality previews shown to client. They cannot download these.</p>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex items-center gap-2 cursor-pointer border border-border rounded px-4 py-2 hover:bg-muted/30">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span>Upload previews</span>
            <input type="file" multiple accept="image/*" hidden onChange={(e) => uploadPreviews(e.target.files)} />
          </label>
          {previews.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearAllPreviews} className="gap-2">
              <Trash2 className="h-4 w-4" /> Clear all
            </Button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 mt-4">
          {previews.map((p) => (
            <div key={p.id} className="relative group bg-muted aspect-square">
              {previewUrls[p.id] && <img src={previewUrls[p.id]} alt="" className="w-full h-full object-cover" />}
              {selections.includes(p.id) && <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded">SELECTED</div>}
              <button onClick={() => deletePreview(p.id)} className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded opacity-0 group-hover:opacity-100"><Trash2 className="h-3 w-3" /></button>
            </div>
          ))}
        </div>
      </section>

      {selections.length > 0 && (
        <section className="mb-10 border border-border rounded p-4 bg-card">
          <h3 className="font-medium">Client selection</h3>
          <p className="text-sm text-muted-foreground">{selections.length} photo(s) selected · Total: {session.currency} {total.toFixed(2)}</p>
        </section>
      )}

      <section>
        <h2 className="font-display text-xl mb-2">Finals ({finals.length})</h2>
        <p className="text-xs text-muted-foreground mb-3">Retouched full-quality photos. {session.include_logo ? "Brand logo: included." : "Brand logo: not included."}</p>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex items-center gap-2 cursor-pointer border border-border rounded px-4 py-2 hover:bg-muted/30">
            {uploadingFinals ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span>Upload finals</span>
            <input type="file" multiple accept="image/*" hidden onChange={(e) => uploadFinals(e.target.files)} />
          </label>
          {finals.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearAllFinals} className="gap-2">
              <Trash2 className="h-4 w-4" /> Clear all
            </Button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 mt-4">
          {finals.map((f) => (
            <div key={f.id} className="relative group bg-muted aspect-square">
              {finalUrls[f.id] && <img src={finalUrls[f.id]} alt="" className="w-full h-full object-cover" />}
              <button onClick={() => deleteFinal(f.id)} className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded opacity-0 group-hover:opacity-100"><Trash2 className="h-3 w-3" /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}