import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Download, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type Item = { id: string; image_url: string; title: string | null };

export default function PrivateGallery() {
  const { slug } = useParams();
  const { toast } = useToast();
  const tokenKey = `pg_token_${slug}`;
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(tokenKey));
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("Private Gallery");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [zipping, setZipping] = useState(false);

  const load = async (tk: string) => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("get-private-gallery", {
      body: { slug, token: tk },
    });
    setLoading(false);
    if (error || (data as any)?.error) {
      localStorage.removeItem(tokenKey);
      setToken(null);
      toast({ title: "Session expired — enter password again", variant: "destructive" });
      return;
    }
    setTitle((data as any).gallery.title);
    setItems((data as any).items);
  };

  useEffect(() => { if (token) load(token); /* eslint-disable-next-line */ }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("verify-gallery-password", { body: { slug, password } });
    setSubmitting(false);
    if (error || (data as any)?.error) {
      toast({ title: (data as any)?.error ?? "Incorrect password", variant: "destructive" });
      return;
    }
    localStorage.setItem(tokenKey, (data as any).token);
    setToken((data as any).token);
  };

  const dl = async (item: Item) => {
    try {
      const r = await fetch(item.image_url);
      const b = await r.blob();
      const name = item.image_url.split("/").pop() || "photo.jpg";
      saveAs(b, name);
    } catch { toast({ title: "Download failed", variant: "destructive" }); }
  };

  const dlAll = async () => {
    if (!items.length) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      await Promise.all(items.map(async (it, i) => {
        try {
          const r = await fetch(it.image_url);
          const b = await r.blob();
          zip.file(`${String(i + 1).padStart(3, "0")}_${it.image_url.split("/").pop() || `photo-${i+1}.jpg`}`, b);
        } catch { /* skip */ }
      }));
      const out = await zip.generateAsync({ type: "blob" });
      saveAs(out, `${title}.zip`);
    } finally { setZipping(false); }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SEO title="Private Gallery" path={`/private/${slug}`} />
        <YkHeader />
        <main className="container-yk min-h-[80vh] flex items-center justify-center">
          <form onSubmit={submit} className="w-full max-w-sm border border-white/10 p-8 bg-card/50 rounded">
            <Lock className="h-6 w-6 mb-4 text-foreground/70" />
            <h1 className="font-display text-2xl mb-1">Private gallery</h1>
            <p className="text-sm text-muted-foreground mb-6">Enter the password your photographer shared with you.</p>
            <Input type="password" autoFocus placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="mb-4" />
            <Button type="submit" className="w-full" disabled={submitting || password.length < 1}>
              {submitting ? "Checking…" : "Unlock"}
            </Button>
          </form>
        </main>
        <YkFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title={title} path={`/private/${slug}`} />
      <YkHeader />
      <div className="container-yk py-10">
        <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
          <div>
            <h1 className="font-display text-3xl m-0">{title}</h1>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mt-1">YEMI KINGS · PRIVATE</p>
          </div>
          <Button onClick={dlAll} disabled={zipping || !items.length} variant="outline" className="gap-2">
            <Download className="h-4 w-4" /> {zipping ? "Preparing…" : "Download all"}
          </Button>
        </div>

        {loading ? <p className="text-center py-20 text-muted-foreground">Loading…</p> :
         items.length === 0 ? <p className="text-center py-20 text-muted-foreground">No photos yet.</p> :
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 [column-fill:_balance]">
            {items.map((it, i) => (
              <figure key={it.id} className="relative mb-3 break-inside-avoid group bg-card overflow-hidden">
                <img src={it.image_url} alt={it.title || `Photo ${i+1}`} loading="lazy" className="w-full h-auto block" />
                <button onClick={() => dl(it)} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition" aria-label="Download">
                  <Download className="h-4 w-4" />
                </button>
              </figure>
            ))}
          </div>}
      </div>
      <YkFooter />
    </div>
  );
}