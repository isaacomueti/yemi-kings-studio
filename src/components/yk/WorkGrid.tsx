import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import work1 from "@/assets/yk/work-1.jpg.asset.json";
import work2 from "@/assets/yk/work-2.jpg.asset.json";
import work3 from "@/assets/yk/work-3.jpg.asset.json";

type Slot = {
  span: "span-8" | "span-4";
  aspect: string;
  label: string;
  num: string;
  defaultUrl?: string;
};

const SLOTS: Slot[] = [
  { span: "span-8", aspect: "16/10", label: "Portrait", num: "01", defaultUrl: work3.url },
  { span: "span-4", aspect: "3/4", label: "Editorial", num: "02", defaultUrl: work2.url },
  { span: "span-4", aspect: "3/4", label: "Fashion", num: "03", defaultUrl: work1.url },
  { span: "span-8", aspect: "16/10", label: "Wedding", num: "04", defaultUrl: work3.url },
  { span: "span-4", aspect: "1/1", label: "Studio", num: "05" },
  { span: "span-4", aspect: "1/1", label: "Travel", num: "06" },
  { span: "span-4", aspect: "1/1", label: "Commercial", num: "07" },
];

export function WorkGrid() {
  const [photos, setPhotos] = useState<string[]>([]);

  useEffect(() => {
    supabase
      .from("gallery_items")
      .select("image_url,display_order,is_visible")
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .limit(20)
      .then(({ data }) => {
        setPhotos((data ?? []).map((r: any) => r.image_url).filter(Boolean));
      });
  }, []);

  return (
    <section
      id="work"
      data-screen-label="Work"
      className="relative z-10 bg-background"
      style={{ padding: "clamp(80px,13vh,170px) 0" }}
    >
      <div className="container-yk">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-[clamp(40px,6vh,72px)]">
          <div>
            <span className="yk-eyebrow mb-5">Selected Work</span>
            <h2 className="m-0 font-display text-foreground" style={{ fontWeight: 400, fontSize: "clamp(36px,5.4vw,82px)", lineHeight: 1.02, letterSpacing: "-0.015em" }}>
              A frame for every story.
            </h2>
          </div>
          <p className="m-0 max-w-sm font-body text-[15px] leading-[1.7] text-[hsl(var(--yk-muted))]">
            Portraits, editorial and events — every commission begins with a quiet conversation about who you are when no one is performing.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-[clamp(10px,1.3vw,20px)]">
          {SLOTS.map((slot, i) => {
            const url = photos[i] ?? slot.defaultUrl;
            const spanClass = slot.span === "span-8" ? "col-span-12 md:col-span-8" : "col-span-6 md:col-span-4";
            return (
              <figure key={i} className={`${spanClass} m-0 group`}>
                <div
                  className="border border-white/[0.08] overflow-hidden bg-[#0c0d12]"
                  style={{ aspectRatio: slot.aspect }}
                >
                  {url ? (
                    <img
                      src={url}
                      alt={`${slot.label} ${slot.num}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-[hsl(34_6%_38%)] text-xs uppercase tracking-[0.3em]">
                      Add via gallery
                    </div>
                  )}
                </div>
                <figcaption className="flex justify-between mt-3 yk-label">
                  <span>{slot.label}</span>
                  <span>{slot.num}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}