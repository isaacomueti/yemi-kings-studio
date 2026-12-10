import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { X, Plus, FileText } from "lucide-react";
import { MediaUploader } from "@/components/admin/MediaUploader";

type SocialEntry = { url: string; enabled: boolean };
type SocialKey = "instagram" | "facebook" | "twitter" | "youtube";
type SocialLinks = Partial<Record<SocialKey, SocialEntry>>;

interface Settings {
  id: number;
  notification_emails: string[];
  site_name: string;
  reply_to: string | null;
  hero_video_url: string | null;
  social_links: SocialLinks | null;
  contact_email: string | null;
  catwalk_pdf_url: string | null;
}

const SOCIAL_KEYS: { key: SocialKey; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "twitter", label: "Twitter / X" },
  { key: "youtube", label: "YouTube" },
];

// Accept legacy string shape and normalise to { url, enabled }
const normalizeSocial = (raw: any): SocialLinks => {
  const out: SocialLinks = {};
  if (!raw || typeof raw !== "object") return out;
  for (const { key } of SOCIAL_KEYS) {
    const v = raw[key];
    if (typeof v === "string") out[key] = { url: v, enabled: true };
    else if (v && typeof v === "object") out[key] = { url: v.url ?? "", enabled: v.enabled !== false };
  }
  return out;
};

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("app_settings").select("*").eq("id", 1).maybeSingle();
    if (data) {
      const d: any = data;
      setS({ ...d, social_links: normalizeSocial(d.social_links) });
    } else {
      const { data: created } = await supabase
        .from("app_settings")
        .insert({
          id: 1,
          notification_emails: ["hello@example.com"],
          site_name: "Yemi Kings",
        })
        .select()
        .single();
      if (created) {
        const d: any = created;
        setS({ ...d, social_links: normalizeSocial(d.social_links) });
      }
    }
  };
  useEffect(() => { load(); }, []);

  if (!s) return <p className="text-muted-foreground">Loading…</p>;

  const sl: SocialLinks = s.social_links ?? {};
  const setSocialField = (k: SocialKey, patch: Partial<SocialEntry>) => {
    const current: SocialEntry = sl[k] ?? { url: "", enabled: true };
    setS({ ...s, social_links: { ...sl, [k]: { ...current, ...patch } } });
  };

  const addEmail = () => {
    const v = emailInput.trim();
    if (!v || !v.includes("@") || s.notification_emails.includes(v)) return;
    setS({ ...s, notification_emails: [...s.notification_emails, v] });
    setEmailInput("");
  };
  const removeEmail = (e: string) =>
    setS({ ...s, notification_emails: s.notification_emails.filter((x) => x !== e) });

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("app_settings")
      .update({
        notification_emails: s.notification_emails,
        site_name: s.site_name,
        reply_to: s.reply_to,
        hero_video_url: s.hero_video_url,
        social_links: s.social_links as any,
        contact_email: s.contact_email,
        catwalk_pdf_url: s.catwalk_pdf_url,
      })
      .eq("id", 1);
    setSaving(false);
    if (error) return toast({ title: "Save failed", description: error.message, variant: "destructive" });
    toast({ title: "Settings saved" });
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-foreground mb-8">Settings</h1>
      <div className="space-y-6 bg-card border border-border rounded-lg p-6">
        <div>
          <Label>Site name</Label>
          <Input value={s.site_name} onChange={(e) => setS({ ...s, site_name: e.target.value })} />
        </div>
        <div>
          <Label>Reply-to address</Label>
          <Input value={s.reply_to ?? ""} onChange={(e) => setS({ ...s, reply_to: e.target.value })} placeholder="hello@example.com" />
        </div>

        <div>
          <Label>Public contact email</Label>
          <Input
            value={s.contact_email ?? ""}
            onChange={(e) => setS({ ...s, contact_email: e.target.value })}
            placeholder="hello@example.com"
          />
          <p className="text-xs text-muted-foreground mt-1">Shown as the mail icon in the footer.</p>
        </div>

        <div>
          <Label>Hero video URL</Label>
          <Input
            value={s.hero_video_url ?? ""}
            onChange={(e) => setS({ ...s, hero_video_url: e.target.value })}
            placeholder="https://…/hero.mp4"
          />
          <p className="text-xs text-muted-foreground mt-1">Used as the background on the homepage.</p>
        </div>

        <div>
          <Label>Catwalk training PDF</Label>
          <p className="text-xs text-muted-foreground mb-2">
            Attached to booking confirmation emails when the booking is for a Catwalk service.
          </p>
          {s.catwalk_pdf_url && (
            <div className="flex items-center gap-2 mb-2 p-2 border border-border rounded bg-background text-sm">
              <FileText className="h-4 w-4 text-primary shrink-0" />
              <a href={s.catwalk_pdf_url} target="_blank" rel="noreferrer" className="truncate underline">
                {s.catwalk_pdf_url.split("/").pop()}
              </a>
              <button
                type="button"
                onClick={() => setS({ ...s, catwalk_pdf_url: null })}
                className="ml-auto text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <MediaUploader
            kind="catwalk-pdf"
            accept="application/pdf"
            multiple={false}
            showPreview={false}
            label={s.catwalk_pdf_url ? "Replace PDF" : "Upload PDF"}
            onUploaded={(urls) => urls[0] && setS({ ...s, catwalk_pdf_url: urls[0] })}
          />
          <Input
            className="mt-2"
            value={s.catwalk_pdf_url ?? ""}
            onChange={(e) => setS({ ...s, catwalk_pdf_url: e.target.value || null })}
            placeholder="Or paste a PDF URL"
          />
        </div>

        <div className="space-y-3">
          <Label>Social links</Label>
          <p className="text-xs text-muted-foreground">Toggle each icon to show or hide it in the footer.</p>
          {SOCIAL_KEYS.map(({ key, label }) => {
            const entry: SocialEntry = sl[key] ?? { url: "", enabled: true };
            return (
              <div key={key} className="flex items-center gap-3">
                <div className="flex items-center gap-2 w-32 shrink-0">
                  <Switch
                    checked={entry.enabled}
                    onCheckedChange={(v) => setSocialField(key, { enabled: v })}
                  />
                  <span className="text-sm">{label}</span>
                </div>
                <Input
                  value={entry.url}
                  onChange={(e) => setSocialField(key, { url: e.target.value })}
                  placeholder={`${label} URL`}
                />
              </div>
            );
          })}
        </div>

        <div>
          <Label>Notification recipients</Label>
          <p className="text-xs text-muted-foreground mb-2">Admin emails that receive new application notifications.</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {s.notification_emails.map((e) => (
              <Badge key={e} variant="secondary" className="gap-1">
                {e}
                <button onClick={() => removeEmail(e)} className="ml-1 hover:text-destructive"><X className="h-3 w-3" /></button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="email@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEmail())}
            />
            <Button type="button" variant="outline" onClick={addEmail}><Plus className="h-4 w-4" /></Button>
          </div>
        </div>

        <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>
      </div>
    </div>
  );
}
