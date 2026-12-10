import portrait from "@/assets/yk/yemi-stage.jpg.asset.json";
import guardian from "@/assets/yk/guardian.webp.asset.json";

const tags = ["Portraits", "Editorial", "Weddings", "Commercial"];

export function About() {
  return (
    <section
      id="about"
      data-screen-label="About"
      className="relative z-10 bg-card"
      style={{ padding: "clamp(80px,13vh,170px) 0" }}
    >
      <div className="container-yk grid grid-cols-1 lg:grid-cols-12 items-center gap-[clamp(36px,5vw,80px)]">
        <div
          className="lg:col-span-5 border border-white/10 overflow-hidden bg-[#0c0d12]"
          style={{
            aspectRatio: "4/5",
            boxShadow:
              "-18px 0 60px hsl(var(--yk-blue) / 0.12), 18px 0 60px hsl(var(--yk-red) / 0.10)",
          }}
        >
          <img src={portrait.url} alt="Portrait of Yemi Kings" className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div className="lg:col-span-7">
          <span className="yk-eyebrow mb-6">About</span>
          <h2 className="m-0 mb-7 font-display text-foreground" style={{ fontWeight: 400, fontSize: "clamp(28px,4.2vw,60px)", lineHeight: 1.08, letterSpacing: "-0.015em" }}>
            <em className="italic">"I want to use photography as a tool for societal re-orientation."</em>
          </h2>
          <p className="m-0 mb-5 max-w-xl font-body text-[16px] leading-[1.78] text-[hsl(34_12%_70%)]">
            Opeyemi Femi-Oke, otherwise known as Yemi Kings, is only just living the life he has always dreamt of as a little boy; he has always wanted to create art. All through his childhood to teenage years, creating art always fascinated him.
          </p>
          <a
            href="https://guardian.ng/tag/yemi-kings/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 mb-9 group no-underline"
            aria-label="Featured in The Guardian — read coverage"
          >
            <span className="font-body text-[10.5px] uppercase tracking-[0.28em] text-[hsl(34_10%_60%)] group-hover:text-foreground transition-colors">
              Featured in
            </span>
            <img
              src={guardian.url}
              alt="The Guardian"
              className="h-[18px] w-auto opacity-80 group-hover:opacity-100 transition-opacity"
              style={{ filter: "brightness(0) invert(1)" }}
            />
          </a>
          <div className="flex flex-wrap gap-2.5">
            {tags.map((t) => (
              <span key={t} className="font-body text-[11px] uppercase tracking-[0.16em] text-[hsl(34_15%_82%)] px-4 py-2.5 border border-white/[0.14] rounded-sm">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}