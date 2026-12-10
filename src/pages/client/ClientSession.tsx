import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ProtectedImage } from "@/components/client/ProtectedImage";
import { useAuth } from "@/hooks/useAuth";

export default function ClientSession() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<any>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [tierIdx, setTierIdx] = useState<number | null>(null);

  const load = async () => {
    const { data: res, error } = await supabase.functions.invoke("get-session-media", { body: { session_id: id } });
    if (error || (res as any)?.error) { toast({ title: (res as any)?.error ?? "Failed to load", variant: "destructive" }); return; }
    setData(res);
    setSelected(new Set((res as any).selected_preview_ids));
    setTierIdx((res as any).session.selected_tier_index);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const logAttempt = async (kind: string) => {
    await supabase.from("screenshot_attempts").insert({
      session_id: id, user_id: user?.id, user_email: user?.email, kind, user_agent: navigator.userAgent,
    });
    toast({ title: "Capture attempt logged", variant: "destructive" });
  };

  const toggle = (pid: string) => {
    if (data?.session.status !== "previews_ready") return;
    setSelected((prev) => { const n = new Set(prev); n.has(pid) ? n.delete(pid) : n.add(pid); return n; });
  };

  const submitSelection = async () => {
    if (!data) return;
    setSubmitting(true);
    try {
      await supabase.from("session_selections").delete().eq("session_id", id);
      const rows = Array.from(selected).map((pid) => ({ session_id: id, preview_id: pid, selected_by: user?.id }));
      if (rows.length) await supabase.from("session_selections").insert(rows);
      const update: any = { status: "selection_submitted" };
      if (data.session.pricing_mode === "tier") update.selected_tier_index = tierIdx ?? 0;
      await supabase.from("client_sessions").update(update).eq("id", id);
      toast({ title: "Selection submitted", description: "Yemi Kings will review and notify you." });
      load();
    } catch (e) { toast({ title: (e as Error).message, variant: "destructive" }); }
    finally { setSubmitting(false); }
  };

  if (!data) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading…</div>;

  const s = data.session;
  const total = s.pricing_mode === "per_photo"
    ? selected.size * Number(s.per_photo_price ?? 0)
    : (s.tiers?.[tierIdx ?? 0]?.price ?? 0);
  const editable = s.status === "previews_ready";
  const wmark = (user?.email ?? "preview").slice(0, 24);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title={s.title} path={`/my/sessions/${id}`} />
      <YkHeader />
      <main className="container-yk py-10 pb-32 min-h-[70vh]">
        <Link to="/my" className="text-xs text-muted-foreground hover:text-foreground">← My sessions</Link>
        <h1 className="font-display text-3xl mt-2">{s.title}</h1>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.status.replace(/_/g, " ")}</p>

        <div className="mt-6 p-4 border border-yellow-500/30 bg-yellow-500/5 rounded text-xs text-yellow-100/80">
          ⚠ These previews are watermarked. Screen-capture attempts are logged. Selected photos will be delivered in full quality after approval.
        </div>

        {s.pricing_mode === "tier" && editable && (
          <div className="mt-6">
            <p className="text-sm font-medium mb-2">Choose a package</p>
            <div className="grid sm:grid-cols-3 gap-2">
              {s.tiers.map((t: any, i: number) => (
                <button key={i} onClick={() => setTierIdx(i)} className={`text-left border rounded p-3 ${tierIdx === i ? "border-primary bg-primary/10" : "border-border"}`}>
                  <p className="font-medium">{t.label}</p>
                  <p className="text-xs text-muted-foreground">{t.photo_count ?? "Unlimited"} photos · {s.currency} {t.price}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {data.previews.map((p: any) => {
            const isSel = selected.has(p.id);
            return (
              <div key={p.id} className={`relative ${isSel ? "ring-2 ring-primary" : ""}`} onClick={() => toggle(p.id)}>
                <ProtectedImage src={p.url} watermark={wmark} onSuspectCapture={logAttempt} className="cursor-pointer" />
                {isSel && <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded z-10">✓ SELECTED</div>}
              </div>
            );
          })}
        </div>

        {data.previews.length === 0 && <p className="text-center text-muted-foreground py-12">Previews not ready yet.</p>}

        {s.status === "delivered" && (
          <div className="mt-12 text-center">
            <Link to={`/my/sessions/${id}/finals`}><Button>Download your final photos →</Button></Link>
          </div>
        )}
      </main>

      {editable && data.previews.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-card border border-border rounded-full px-6 py-3 shadow-2xl flex items-center gap-4 z-40">
          <span className="text-sm">{selected.size} selected · <strong>{s.currency} {total.toFixed(2)}</strong></span>
          <Button onClick={submitSelection} disabled={submitting || selected.size === 0 || (s.pricing_mode === "tier" && tierIdx === null)}>
            {submitting ? "Submitting…" : "Submit selection"}
          </Button>
        </div>
      )}

      <YkFooter />
    </div>
  );
}