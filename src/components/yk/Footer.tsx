import logoAsset from "@/assets/yk/logo.png.asset.json";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Social = {
  instagram?: string;
  facebook?: string;
  twitter?: string;
  youtube?: string;
  tiktok?: string;
  linkedin?: string;
};

const FALLBACK_EMAIL = "hello@example.com";
const sanitizeEmail = (e?: string | null) => {
  if (!e) return FALLBACK_EMAIL;
  return /worldcharming|smartcourage/i.test(e) ? FALLBACK_EMAIL : e;
};
const sanitizeUrl = (u?: string | null) => {
  if (!u) return undefined;
  return /worldcharming|smartcourage/i.test(u) ? undefined : u;
};

export function YkFooter() {
  const [contact, setContact] = useState<string>(FALLBACK_EMAIL);
  const [social, setSocial] = useState<Social>({});

  useEffect(() => {
    // cache-bust so a stale CDN/browser cache can't show legacy values
    const v = Date.now();
    supabase
      .from("app_settings")
      .select("contact_email,social_links")
      .eq("id", 1)
      .gt("id", 0) // no-op filter just to vary the request
      .maybeSingle()
      .then(({ data }: any) => {
        setContact(sanitizeEmail(data?.contact_email));
        if (data?.social_links) {
          const s: Social = {};
          for (const k of ["instagram", "facebook", "twitter", "youtube", "tiktok", "linkedin"] as const) {
            const v = data.social_links?.[k];
            const raw = typeof v === "string" ? v : v?.enabled !== false ? v?.url : undefined;
            const clean = sanitizeUrl(raw);
            if (clean) s[k] = clean;
          }
          setSocial(s);
        }
      });
    void v;
  }, []);

  return (
    <footer className="relative z-10 border-t border-white/5 bg-[#050608]">
      <div className="container-yk py-12 flex flex-col md:flex-row items-center md:items-end justify-between gap-8">
        <div className="flex items-center gap-4">
          <img src={logoAsset.url} alt="Yemi Kings" className="h-12 w-auto invert opacity-90" />
        </div>
        <div className="flex flex-col items-center md:items-end gap-2">
          <a href={`mailto:${contact}`} className="font-display text-lg text-foreground no-underline hover:opacity-80">{contact}</a>
          <div className="flex gap-5 text-[11px] uppercase tracking-[0.22em] text-[hsl(34_8%_55%)]">
            {social.instagram && <a className="hover:text-foreground" href={social.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {social.tiktok && <a className="hover:text-foreground" href={social.tiktok} target="_blank" rel="noreferrer">TikTok</a>}
            {social.linkedin && <a className="hover:text-foreground" href={social.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
            {social.facebook && <a className="hover:text-foreground" href={social.facebook} target="_blank" rel="noreferrer">Facebook</a>}
            {social.twitter && <a className="hover:text-foreground" href={social.twitter} target="_blank" rel="noreferrer">Twitter</a>}
            {social.youtube && <a className="hover:text-foreground" href={social.youtube} target="_blank" rel="noreferrer">YouTube</a>}
          </div>
          <p className="text-[10.5px] tracking-[0.3em] uppercase text-[hsl(34_6%_42%)] mt-2">© {new Date().getFullYear()} Yemi Kings</p>
        </div>
      </div>
    </footer>
  );
}