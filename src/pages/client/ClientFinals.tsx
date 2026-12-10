import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function ClientFinals() {
  const { id } = useParams();
  const { toast } = useToast();
  const [data, setData] = useState<any>(null);
  const [zipping, setZipping] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: res, error } = await supabase.functions.invoke("get-session-media", { body: { session_id: id } });
      if (error || (res as any)?.error) { toast({ title: (res as any)?.error ?? "Failed", variant: "destructive" }); return; }
      setData(res);
    })();
  }, [id, toast]);

  const dl = async (url: string, name: string) => {
    const r = await fetch(url); const b = await r.blob(); saveAs(b, name);
  };
  const dlAll = async () => {
    if (!data?.finals?.length) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      await Promise.all(data.finals.map(async (f: any, i: number) => {
        if (!f.url) return;
        const r = await fetch(f.url); const b = await r.blob();
        zip.file(`${String(i + 1).padStart(3, "0")}.jpg`, b);
      }));
      const out = await zip.generateAsync({ type: "blob" });
      saveAs(out, `${data.session.title}.zip`);
    } finally { setZipping(false); }
  };

  if (!data) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title={`${data.session.title} — Finals`} path={`/my/sessions/${id}/finals`} />
      <YkHeader />
      <main className="container-yk py-10 min-h-[70vh]">
        <Link to={`/my/sessions/${id}`} className="text-xs text-muted-foreground hover:text-foreground">← Back</Link>
        <div className="flex items-center justify-between mt-2 mb-6">
          <h1 className="font-display text-3xl">{data.session.title} — Final photos</h1>
          <Button onClick={dlAll} disabled={zipping || !data.finals.length} className="gap-2"><Download className="h-4 w-4" />{zipping ? "Preparing…" : "Download all"}</Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {data.finals.map((f: any, i: number) => (
            <figure key={f.id} className="relative group bg-card overflow-hidden">
              <img src={f.url} alt="" className="w-full h-auto block" />
              <button onClick={() => dl(f.url, `photo-${i + 1}.jpg`)} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100"><Download className="h-4 w-4" /></button>
            </figure>
          ))}
          {!data.finals.length && <p className="text-muted-foreground col-span-full text-center py-12">No finals yet.</p>}
        </div>
      </main>
      <YkFooter />
    </div>
  );
}