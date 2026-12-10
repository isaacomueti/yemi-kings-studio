import { Link } from "react-router-dom";

const SERVICES = [
  {
    n: "01",
    title: "Portrait Sessions",
    body: "A directed studio or location session built to find your most honest expression.",
    points: ["2 hour session", "Hand-finished retouching", "Print-ready delivery"],
    accent: "hsl(var(--yk-red) / 0.5)",
  },
  {
    n: "02",
    title: "Events & Weddings",
    body: "Full-day documentary coverage that keeps the magic of the moment intact.",
    points: ["Up to 10 hours coverage", "Second photographer optional", "Curated online gallery"],
    accent: "hsl(310 40% 55% / 0.6)",
  },
  {
    n: "03",
    title: "Editorial & Commercial",
    body: "Campaigns and stories for brands and publications, delivered to an international standard.",
    points: ["Concept & art direction", "Full production crew", "Licensing worldwide"],
    accent: "hsl(var(--yk-blue) / 0.6)",
  },
];

export function Services() {
  return (
    <section
      id="services"
      data-screen-label="Services"
      className="relative z-10 bg-background"
      style={{ padding: "clamp(80px,13vh,170px) 0" }}
    >
      <div className="container-yk">
        <div className="mb-[clamp(40px,6vh,72px)] max-w-2xl">
          <span className="yk-eyebrow mb-5">Services</span>
          <h2 className="m-0 font-display text-foreground" style={{ fontWeight: 400, fontSize: "clamp(36px,5.4vw,82px)", lineHeight: 1.02, letterSpacing: "-0.015em" }}>
            How we work together.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[clamp(14px,1.6vw,24px)]">
          {SERVICES.map((s) => (
            <div
              key={s.n}
              className="group border border-white/10 rounded-[3px] bg-card flex flex-col transition-colors duration-300 hover:border-white/30"
              style={{ padding: "clamp(28px,3vw,40px)", minHeight: 380 }}
            >
              <span className="font-display text-[22px] text-[hsl(34_6%_48%)]">{s.n}</span>
              <h3 className="mt-3.5 mb-4 font-display text-[30px] leading-[1.1] text-foreground" style={{ fontWeight: 500 }}>
                {s.title}
              </h3>
              <p className="m-0 mb-6 font-body text-[15px] leading-[1.7] text-[hsl(var(--yk-muted))]">
                {s.body}
              </p>
              <div className="flex flex-col gap-2.5 mb-7">
                {s.points.map((p) => (
                  <span key={p} className="font-body text-[13.5px] text-[hsl(34_14%_74%)]">— {p}</span>
                ))}
              </div>
              <Link
                to="/book"
                className="mt-auto self-start font-body text-[11.5px] uppercase tracking-[0.18em] text-foreground no-underline pb-1.5 border-b"
                style={{ borderColor: s.accent }}
              >
                Enquire — by request
              </Link>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link
            to="/services"
            className="inline-flex font-body text-[12px] uppercase tracking-[0.22em] text-foreground no-underline px-9 py-4 rounded-sm yk-cta-glow bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] transition-colors"
          >
            See all services & book a session
          </Link>
        </div>
      </div>
    </section>
  );
}