import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, ArrowRight } from "lucide-react";

type Tier = { label: string; photo_count: number | null; price: number };
type Session = {
  id: string; title: string; client_email: string; client_name: string | null;
  pricing_mode: "per_photo" | "tier"; per_photo_price: number; tiers: Tier[]; currency: string;
  status: string; include_logo: boolean; created_at: string;
};

export default function AdminSessions() {
  const { toast } = useToast();
  const [list, setList] = useState<Session[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [mode, setMode] = useState<"per_photo" | "tier">("per_photo");
  const [perPhoto, setPerPhoto] = useState("25");
  const [tiers, setTiers] = useState<Tier[]>([
    { label: "5 photos", photo_count: 5, price: 100 },
    { label: "10 photos", photo_count: 10, price: 180 },
  ]);
  const [includeLogo, setIncludeLogo] = useState(true);

  const refresh = async () => {
    const { data } = await supabase.from("client_sessions").select("*").order("created_at", { ascending: false });
    setList((data ?? []) as any);
  };
  useEffect(() => { refresh(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !clientEmail) { toast({ title: "Title and client email required", variant: "destructive" }); return; }
    const { error } = await supabase.from("client_sessions").insert({
      title, client_email: clientEmail, client_name: clientName || null,
      pricing_mode: mode, per_photo_price: mode === "per_photo" ? Number(perPhoto) : 0,
      tiers: mode === "tier" ? tiers : [],
      currency, include_logo: includeLogo,
    });
    if (error) { toast({ title: error.message, variant: "destructive" }); return; }
    toast({ title: "Session created", description: "Ask the client to sign up at /auth/signup using the same email." });
    setOpen(false); setTitle(""); setClientEmail(""); setClientName(""); refresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Studio Sessions</h1>
          <p className="text-sm text-muted-foreground">In-studio shoots. Upload previews, get client selection, deliver finals.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" /> New Session</Button></DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>New studio session</DialogTitle></DialogHeader>
            <form onSubmit={create} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div><Label>Session title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Jane Doe — June portraits" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Client name</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} /></div>
                <div><Label>Client email *</Label><Input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Currency</Label><Input value={currency} onChange={(e) => setCurrency(e.target.value)} /></div>
                <div className="flex items-end gap-2">
                  <input id="logo" type="checkbox" checked={includeLogo} onChange={(e) => setIncludeLogo(e.target.checked)} />
                  <Label htmlFor="logo" className="m-0">Brand logo on finals</Label>
                </div>
              </div>
              <div>
                <Label>Pricing mode</Label>
                <RadioGroup value={mode} onValueChange={(v) => setMode(v as any)} className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="per_photo" /> Per photo</label>
                  <label className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="tier" /> Package tiers</label>
                </RadioGroup>
              </div>
              {mode === "per_photo" ? (
                <div><Label>Price per photo ({currency})</Label><Input type="number" min="0" step="0.01" value={perPhoto} onChange={(e) => setPerPhoto(e.target.value)} /></div>
              ) : (
                <div className="space-y-2">
                  <Label>Tiers</Label>
                  {tiers.map((t, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <Input className="col-span-5" placeholder="Label" value={t.label} onChange={(e) => { const c = [...tiers]; c[i].label = e.target.value; setTiers(c); }} />
                      <Input className="col-span-3" type="number" placeholder="# photos" value={t.photo_count ?? ""} onChange={(e) => { const c = [...tiers]; c[i].photo_count = e.target.value ? Number(e.target.value) : null; setTiers(c); }} />
                      <Input className="col-span-3" type="number" placeholder="Price" value={t.price} onChange={(e) => { const c = [...tiers]; c[i].price = Number(e.target.value); setTiers(c); }} />
                      <Button type="button" variant="ghost" size="sm" className="col-span-1" onClick={() => setTiers(tiers.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => setTiers([...tiers, { label: "", photo_count: null, price: 0 }])}>Add tier</Button>
                </div>
              )}
              <Button type="submit" className="w-full">Create session</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3">
        {list.length === 0 && <p className="text-center py-12 text-muted-foreground">No sessions yet.</p>}
        {list.map((s) => (
          <Link to={`/admin/sessions/${s.id}`} key={s.id} className="flex items-center gap-4 border border-border rounded p-4 bg-card hover:bg-muted/30 transition">
            <div className="flex-1 min-w-0">
              <p className="font-medium">{s.title}</p>
              <p className="text-xs text-muted-foreground truncate">{s.client_name ? `${s.client_name} · ` : ""}{s.client_email}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {s.pricing_mode === "per_photo" ? `${s.currency} ${s.per_photo_price}/photo` : `${s.tiers?.length ?? 0} tiers`}
                {" · "}{s.include_logo ? "Logo: yes" : "Logo: no"}
              </p>
            </div>
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.status.replace(/_/g, " ")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ))}
      </div>
    </div>
  );
}