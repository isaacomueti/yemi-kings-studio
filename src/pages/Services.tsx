import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";

const SERVICES = [
  {
    id: "portrait",
    title: "Portrait — Studio & Outdoor",
    body: "A directed sitting to find your most honest expression. Hand-finished, print ready.",
    points: ["2-hour studio or location session", "Hand-finished retouching", "Print-ready files + web set"],
    accent: "hsl(var(--yk-red) / 0.6)",
  },
  {
    id: "editorial",
    title: "Editorial & Fashion",
    body: "Magazine-grade stories with concept, styling and full post-production.",
    points: ["Concept & art direction", "Styling / glam coordination", "Worldwide licensing on request"],
    accent: "hsl(var(--yk-blue) / 0.6)",
  },
  {
    id: "wedding",
    title: "Wedding & Engagement",
    body: "Documentary coverage that keeps the magic of the day intact.",
    points: ["Up to 10 hours coverage", "Second photographer optional", "Curated online gallery"],
    accent: "hsl(310 40% 55% / 0.6)",
  },
  {
    id: "family",
    title: "Family & Generational",
    body: "Multi-generation portraiture made to be hung on a wall.",
    points: ["Up to 12 people", "Indoor or outdoor", "Wall-print consultation"],
    accent: "hsl(var(--yk-red) / 0.45)",
  },
  {
    id: "corporate",
    title: "Corporate / Brand Headshots",
    body: "Polished individual and team portraits for press kits and websites.",
    points: ["Up to 20 people / day", "Consistent lighting set", "Same-day previews"],
    accent: "hsl(var(--yk-blue) / 0.45)",
  },
  {
    id: "event",
    title: "Event Coverage",
    body: "Conferences, launches and milestone celebrations — discreet and complete.",
    points: ["Multi-photographer crew", "Same-night highlight set", "Full gallery in 7 days"],
    accent: "hsl(38 70% 55% / 0.55)",
  },
  {
    id: "film",
    title: "Film & Documentary Direction",
    body: "Short-form documentary and brand films directed by Yemi Kings.",
    points: ["Concept to final cut", "Crew & locations sourced", "Colour & sound mastering"],
    accent: "hsl(var(--yk-red) / 0.6)",
  },
  {
    id: "mentorship",
    title: "Photography Mentorship",
    body: "1-on-1 workshops and creative direction sessions for emerging photographers.",
    points: ["1-on-1 or small group", "Portfolio review", "Studio-day shadowing option"],
    accent: "hsl(var(--yk-blue) / 0.6)",
  },
];

export default function Services() {
  const [selected, setSelected] = useState<string[]>([]);
  const navigate = useNavigate();
  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const goToBooking = () => {
    if (selected.length === 0) return;
    navigate(`/book?services=${selected.join(",")}#booking-form`);
  };
  return (
    <div className="relative bg-background text-foreground min-h-screen">
      <SEO
        title="Services — Yemi Kings"
        description="Portrait, editorial, wedding, family, corporate, event, film direction and mentorship — eight ways to work with Yemi Kings Studios."
        path="/services"
      />
      <YkHeader />

      <main className="pt-32 pb-24">
        <section className="container-yk text-center mb-16">
          <span className="yk-eyebrow mb-5 justify-center">Services</span>
          <h1
            className="font-display text-foreground m-0"
            style={{ fontWeight: 400, fontSize: "clamp(36px,5.4vw,84px)", lineHeight: 1.02, letterSpacing: "-0.015em" }}
          >
            Eight ways we work <em className="italic">together</em>.
          </h1>
          <p className="max-w-2xl mx-auto mt-6 font-body text-[16px] leading-[1.78] text-[hsl(var(--yk-muted))]">
            From a single sitting to a multi-day production. Pick the one that fits — you'll go straight to the booking form with it pre-selected.
          </p>
        </section>

        <section className="container-yk">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[clamp(14px,1.6vw,22px)]">
            {SERVICES.map((s, i) => (
              <div
                key={s.id}
                className="group border rounded-[3px] bg-card flex flex-col transition-colors duration-300"
                style={{
                  padding: "clamp(24px,2.4vw,32px)",
                  minHeight: 380,
                  borderColor: selected.includes(s.id) ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.10)",
                  boxShadow: selected.includes(s.id)
                    ? "inset 0 0 0 1px hsl(var(--yk-blue) / 0.4), 0 0 24px hsl(var(--yk-red) / 0.18)"
                    : undefined,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-[20px] text-[hsl(34_6%_50%)]">{String(i + 1).padStart(2, "0")}</span>
                  <button
                    type="button"
                    onClick={() => toggle(s.id)}
                    aria-pressed={selected.includes(s.id)}
                    aria-label={selected.includes(s.id) ? `Remove ${s.title}` : `Add ${s.title}`}
                    className="h-7 w-7 rounded-full border flex items-center justify-center transition-colors"
                    style={{
                      borderColor: selected.includes(s.id) ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.2)",
                      background: selected.includes(s.id) ? "rgba(255,255,255,0.9)" : "transparent",
                      color: selected.includes(s.id) ? "#0a0b11" : "#cfc8be",
                    }}
                  >
                    {selected.includes(s.id) ? <Check className="h-3.5 w-3.5" /> : <span className="text-[14px] leading-none">+</span>}
                  </button>
                </div>
                <h2 className="mt-3 mb-3 font-display text-[22px] leading-[1.15] text-foreground" style={{ fontWeight: 500 }}>
                  {s.title}
                </h2>
                <p className="m-0 mb-5 font-body text-[14px] leading-[1.65] text-[hsl(var(--yk-muted))]">
                  {s.body}
                </p>
                <div className="flex flex-col gap-2 mb-6">
                  {s.points.map((p) => (
                    <span key={p} className="font-body text-[13px] text-[hsl(34_14%_74%)]">— {p}</span>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => toggle(s.id)}
                    className="font-body text-[11px] uppercase tracking-[0.2em] text-foreground pb-1.5 border-b"
                    style={{ borderColor: s.accent }}
                  >
                    {selected.includes(s.id) ? "Added" : "Add to enquiry"}
                  </button>
                  <Link
                    to={`/book?services=${s.id}#booking-form`}
                    className="font-body text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--yk-muted))] no-underline pb-1.5 border-b border-white/10 hover:text-foreground"
                  >
                    Book just this
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container-yk mt-24">
          <div
            className="text-center border border-white/10 rounded-[3px] bg-card"
            style={{ padding: "clamp(40px,6vw,72px) clamp(24px,5vw,60px)" }}
          >
            <span className="yk-eyebrow mb-5 justify-center">Not sure which one?</span>
            <h3 className="font-display text-foreground m-0 mb-5" style={{ fontWeight: 400, fontSize: "clamp(28px,3.8vw,52px)", lineHeight: 1.05, letterSpacing: "-0.012em" }}>
              Tell Yemi about the shoot — he'll suggest the right fit.
            </h3>
            <Link
              to="/book"
              className="inline-flex font-body text-[12px] uppercase tracking-[0.22em] text-foreground no-underline px-9 py-4 rounded-sm yk-cta-glow bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] transition-colors"
            >
              Talk to Yemi
            </Link>
          </div>
        </section>
      </main>

      {/* Sticky action bar — appears once user adds 1+ services */}
      {selected.length > 0 && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10"
          style={{
            background: "rgba(6,7,11,0.78)",
            backdropFilter: "blur(18px) saturate(140%)",
            WebkitBackdropFilter: "blur(18px) saturate(140%)",
          }}
        >
          <div className="container-yk flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="font-body text-[13px] text-[hsl(34_14%_82%)]">
              <span className="text-foreground">{selected.length}</span> selected · {selected.map((id) => SERVICES.find((s) => s.id === id)?.title).filter(Boolean).join(", ")}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelected([])}
                className="font-body text-[11px] uppercase tracking-[0.22em] text-[hsl(var(--yk-muted))] hover:text-foreground"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={goToBooking}
                className="font-body text-[12px] uppercase tracking-[0.22em] text-foreground px-7 py-3 rounded-sm yk-cta-glow bg-[rgba(12,13,18,0.6)] hover:bg-[rgba(20,21,28,0.8)] transition-colors"
              >
                Continue to booking →
              </button>
            </div>
          </div>
        </div>
      )}

      <YkFooter />
    </div>
  );
}