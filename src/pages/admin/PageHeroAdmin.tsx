import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface HeroRow {
  slug: string;
  eyebrow: string | null;
  title: string | null;
  subtitle: string | null;
}

/** All editable hero locations across the site. */
const PAGES: { slug: string; label: string; defaults: { eyebrow: string; title: string; subtitle?: string } }[] = [
  { slug: "editorial",        label: "Editorial",                    defaults: { eyebrow: "Editorial", title: "Notes from the House" } },
  { slug: "magazine",         label: "Magazine",                     defaults: { eyebrow: "Magazine", title: "Man Magazine Nigeria", subtitle: "Documenting and celebrating successful male industry professionals." } },
  { slug: "royalties",        label: "Royalties",                    defaults: { eyebrow: "Royalties", title: "The Royalties of the House", subtitle: "Each class. Each crown. Each legacy." } },
  { slug: "the-craft",        label: "The Craft",                    defaults: { eyebrow: "The Craft", title: "Unlocking the small box that defines beauty." } },
  { slug: "the-practice",     label: "The Practice (hub)",           defaults: { eyebrow: "The Practice", title: "Four Disciplines, One House" } },
  { slug: "book-me",          label: "Book Me",                      defaults: { eyebrow: "Book Me", title: "Begin a Conversation" } },
  { slug: "practice/catwalk-presence",   label: "Practice — Catwalk & Presence",     defaults: { eyebrow: "The Practice — 01", title: "Catwalk and Presence",          subtitle: "Where movement becomes authority." } },
  { slug: "practice/creative-direction", label: "Practice — Creative Direction",     defaults: { eyebrow: "The Practice — 02", title: "Creative / Artistic Direction", subtitle: "Visual systems built to communicate, not decorate." } },
  { slug: "practice/fashion-styling",    label: "Practice — Fashion Styling",        defaults: { eyebrow: "The Practice — 03", title: "Fashion Styling",               subtitle: "Image, refined and defined." } },
  { slug: "practice/pageant-production", label: "Practice — Pageant Production",     defaults: { eyebrow: "The Practice — 04", title: "Pageant Production",            subtitle: "Building platforms that build people." } },
];

export default function PageHeroAdmin() {
  const [rows, setRows] = useState<Record<string, HeroRow>>({});
  const [activeSlug, setActiveSlug] = useState<string>(PAGES[0].slug);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await (supabase as any).from("page_hero").select("*");
    const map: Record<string, HeroRow> = {};
    (data ?? []).forEach((r: HeroRow) => { map[r.slug] = r; });
    setRows(map);
  };
  useEffect(() => { load(); }, []);

  const page = useMemo(() => PAGES.find((p) => p.slug === activeSlug)!, [activeSlug]);
  const row = rows[activeSlug];
  const value: HeroRow = {
    slug: activeSlug,
    eyebrow: row?.eyebrow ?? page.defaults.eyebrow,
    title:   row?.title   ?? page.defaults.title,
    subtitle: row?.subtitle ?? page.defaults.subtitle ?? "",
  };

  const update = (patch: Partial<HeroRow>) => {
    setRows({ ...rows, [activeSlug]: { ...value, ...patch } });
  };

  const save = async () => {
    setBusy(true);
    const v = rows[activeSlug] ?? value;
    const payload = {
      slug: activeSlug,
      eyebrow: v.eyebrow || null,
      title: v.title || null,
      subtitle: v.subtitle || null,
    };
    const { error } = await (supabase as any).from("page_hero").upsert(payload, { onConflict: "slug" });
    setBusy(false);
    if (error) return toast({ title: "Save failed", description: error.message, variant: "destructive" });
    toast({ title: "Hero saved" });
    load();
  };

  const reset = async () => {
    if (!confirm("Reset this page's hero to the original built-in text?")) return;
    setBusy(true);
    await (supabase as any).from("page_hero").delete().eq("slug", activeSlug);
    setBusy(false);
    toast({ title: "Reset" });
    load();
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl mb-1">Page Hero Texts</h1>
      <p className="text-muted-foreground mb-6">
        Edit the eyebrow, headline, and subtitle that appear at the top of public pages.
      </p>

      <div className="mb-6">
        <Label>Page</Label>
        <Select value={activeSlug} onValueChange={setActiveSlug}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {PAGES.map((p) => (
              <SelectItem key={p.slug} value={p.slug}>{p.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div>
          <Label>Eyebrow (small uppercase line)</Label>
          <Input value={value.eyebrow ?? ""} onChange={(e) => update({ eyebrow: e.target.value })} />
        </div>
        <div>
          <Label>Title (main headline)</Label>
          <Input value={value.title ?? ""} onChange={(e) => update({ title: e.target.value })} />
        </div>
        <div>
          <Label>Subtitle (optional supporting line)</Label>
          <Textarea rows={2} value={value.subtitle ?? ""} onChange={(e) => update({ subtitle: e.target.value })} />
        </div>
        <div className="flex justify-between pt-2">
          <Button variant="outline" onClick={reset} disabled={busy}>Reset to default</Button>
          <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
        </div>
      </div>
    </div>
  );
}
