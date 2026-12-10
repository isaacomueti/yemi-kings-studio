import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import portrait from "@/assets/yk/yemi-stage.jpg.asset.json";
import guardian from "@/assets/yk/guardian.webp.asset.json";

const socials = [
  { label: "Instagram", url: "https://www.instagram.com/yemikingsstudios/", handle: "@yemikingsstudios" },
  { label: "TikTok", url: "https://www.tiktok.com/@yemikingsstudios", handle: "@yemikingsstudios" },
  { label: "LinkedIn", url: "https://ng.linkedin.com/in/yemi-kings-34a982137", handle: "Yemi Kings" },
  { label: "Twitter / X", url: "https://twitter.com/FemiOkeOpe", handle: "@FemiOkeOpe" },
];

const ADDRESS = "20b Cornelius Odinjor Cres, Chevyview Estate, Lagos 105102";
const MAPS_QUERY = encodeURIComponent(ADDRESS);

export default function About() {
  return (
    <div className="relative bg-background text-foreground min-h-screen">
      <SEO
        title="About Yemi Kings — Luxury Portrait Photographer, Lagos"
        description="Yemi Kings (Opeyemi Femi-Oke) is a multiple award-winning Nigerian visual storyteller, luxury portrait photographer, and filmmaker based in Lagos."
        path="/about"
      />
      <YkHeader />

      <main className="pt-32 pb-24">
        {/* Hero */}
        <section className="container-yk grid grid-cols-1 lg:grid-cols-12 gap-[clamp(36px,5vw,80px)] items-end mb-[clamp(64px,10vh,140px)]">
          <div className="lg:col-span-5 border border-white/10 overflow-hidden bg-[#0c0d12]" style={{ aspectRatio: "4/5" }}>
            <img src={portrait.url} alt="Portrait of Yemi Kings on stage" className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-7">
            <span className="yk-eyebrow mb-6">About</span>
            <h1 className="m-0 mb-6 font-display text-foreground" style={{ fontWeight: 400, fontSize: "clamp(40px,6vw,86px)", lineHeight: 1.02, letterSpacing: "-0.02em" }}>
              Yemi Kings.
            </h1>
            <p className="m-0 max-w-xl font-body text-[16px] leading-[1.78] text-[hsl(34_14%_78%)]">
              Opeyemi Femi-Oke — visual storyteller, luxury portrait photographer, and filmmaker, based in Lagos. Multiple award-winning. Trusted by high-net-worth individuals, captains of industry, and respected monarchs.
            </p>
          </div>
        </section>

        {/* Studio intro */}
        <section className="container-yk mb-[clamp(64px,10vh,140px)] max-w-4xl">
          <span className="yk-eyebrow mb-6">The Studio</span>
          <p className="font-display text-foreground m-0 mb-8" style={{ fontWeight: 400, fontSize: "clamp(22px,2.6vw,34px)", lineHeight: 1.35, letterSpacing: "-0.01em" }}>
            In the vibrant Chevyview Estate, nestled in the heart of Eti Osa, Lagos, lies Yemi Kings Studios — a sanctuary for visual artistry and creative expression.
          </p>
          <p className="font-body text-[16px] leading-[1.78] text-[hsl(34_12%_70%)] m-0">
            This photography studio seamlessly blends technical excellence with artistic flair, serving as a vibrant hub for photographers and content creators alike. From breathtaking portraits to captivating landscapes and compelling commercial projects, Yemi Kings Studios pushes creative boundaries, transforming ordinary moments into extraordinary works of art.
          </p>
        </section>

        {/* Career */}
        <section className="bg-card border-y border-white/5 py-[clamp(64px,10vh,120px)] mb-[clamp(64px,10vh,140px)]">
          <div className="container-yk grid grid-cols-1 md:grid-cols-3 gap-[clamp(30px,4vw,60px)]">
            {[
              { h: "Photography", b: "Work at Yemi Kings Studios blends fine art and glamour — with a distinct focus on capturing deep human stories and raw emotion." },
              { h: "Media & Filmmaking", b: "A public speaker and filmmaker whose directorial debut UBUNTU explores how visual storytelling rebuilds identity." },
              { h: "Mentorship", b: "Trained at the Canon Academy. Trainer and speaker at the Nigerian Photography Expo and Conference (NIPHEC), mentoring the next generation of creatives." },
            ].map((c) => (
              <div key={c.h}>
                <h3 className="font-display text-foreground m-0 mb-3" style={{ fontSize: "clamp(22px,2.2vw,30px)", letterSpacing: "-0.01em" }}>{c.h}</h3>
                <p className="font-body text-[15px] leading-[1.72] text-[hsl(34_12%_70%)] m-0">{c.b}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TEDx */}
        <section className="container-yk mb-[clamp(64px,10vh,140px)] max-w-5xl">
          <span className="yk-eyebrow mb-6">Featured Talk</span>
          <h2 className="font-display text-foreground m-0 mb-8" style={{ fontWeight: 400, fontSize: "clamp(28px,3.6vw,50px)", letterSpacing: "-0.015em" }}>
            TEDx — On visual storytelling.
          </h2>
          <div className="border border-white/10 overflow-hidden bg-black" style={{ aspectRatio: "16/9" }}>
            <iframe
              src="https://www.youtube.com/embed/9MYpC5rqgKg"
              title="Yemi Kings — TEDx Talk"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>

        {/* Press */}
        <section className="container-yk mb-[clamp(64px,10vh,140px)] flex flex-wrap items-center gap-6">
          <span className="font-body text-[10.5px] uppercase tracking-[0.28em] text-[hsl(34_10%_60%)]">Featured in</span>
          <a href="https://guardian.ng/tag/yemi-kings/" target="_blank" rel="noreferrer" aria-label="The Guardian coverage">
            <img src={guardian.url} alt="The Guardian" className="h-[22px] w-auto opacity-80 hover:opacity-100 transition-opacity" style={{ filter: "brightness(0) invert(1)" }} />
          </a>
        </section>

        {/* Visit */}
        <section className="container-yk mb-[clamp(64px,10vh,140px)] grid grid-cols-1 lg:grid-cols-12 gap-[clamp(30px,4vw,60px)]">
          <div className="lg:col-span-5">
            <span className="yk-eyebrow mb-6">Visit the Studio</span>
            <h2 className="font-display text-foreground m-0 mb-6" style={{ fontWeight: 400, fontSize: "clamp(28px,3.6vw,50px)", letterSpacing: "-0.015em" }}>
              Chevyview Estate, Lagos.
            </h2>
            <address className="not-italic font-body text-[15px] leading-[1.78] text-[hsl(34_14%_78%)] mb-6">
              {ADDRESS}<br />
              <a href="tel:+2340000000000" className="text-foreground no-underline hover:opacity-80">0800 000 0000</a>
            </address>
            <div className="font-body text-[14px] text-[hsl(34_12%_70%)] mb-8">
              <div className="uppercase tracking-[0.22em] text-[11px] text-[hsl(34_10%_55%)] mb-2">Hours</div>
              <div>Monday – Sunday · 9 am – 8 pm</div>
            </div>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block font-body text-[11.5px] uppercase tracking-[0.22em] text-foreground no-underline px-7 py-3.5 rounded-sm yk-cta-glow bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] transition-colors"
            >
              Get directions
            </a>
          </div>
          <div className="lg:col-span-7 border border-white/10 overflow-hidden bg-[#0c0d12]" style={{ aspectRatio: "4/3" }}>
            <iframe
              title="Yemi Kings Studios map"
              src={`https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`}
              className="w-full h-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>

        {/* Connect */}
        <section className="container-yk">
          <span className="yk-eyebrow mb-6">Connect</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[clamp(14px,1.6vw,22px)]">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="group block no-underline border border-white/10 hover:border-white/30 transition-colors p-6 bg-card"
              >
                <div className="font-body text-[10.5px] uppercase tracking-[0.28em] text-[hsl(34_10%_60%)] mb-2">{s.label}</div>
                <div className="font-display text-foreground text-[20px] group-hover:opacity-80 transition-opacity">{s.handle}</div>
              </a>
            ))}
          </div>
        </section>
      </main>

      <YkFooter />
    </div>
  );
}