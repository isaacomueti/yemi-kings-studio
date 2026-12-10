import { useEffect, useRef, useState } from "react";
import camFront from "@/assets/yk/cam-front.png.asset.json";
import camTop from "@/assets/yk/cam-top.png.asset.json";
import camBack from "@/assets/yk/cam-back.png.asset.json";
import camLogo from "@/assets/yk/cam-logo.png.asset.json";

const DEFAULT_HEADLINES = [
  { plain: "A picture is a ", em: "magical", tail: " thing." },
  { plain: "Capturing true ", em: "essence", tail: "." },
  { plain: "", em: "Master", tail: " photographer." },
];

// Four image frames synced to scroll progress (0..1 over the 510vh section).
const FRAMES = [
  { src: camFront.url, alt: "Canon DSLR front view" },
  { src: camTop.url, alt: "Canon DSLR top with lens" },
  { src: camBack.url, alt: "Canon DSLR back with articulating screen" },
  { src: camLogo.url, alt: "Yemi Kings logo on camera display" },
];

export function HeroSequence({
  headlines = DEFAULT_HEADLINES,
}: {
  headlines?: { plain: string; em: string; tail: string }[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const update = () => setReduced(mq.matches);
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const sticky = el.firstElementChild as HTMLElement | null;
        const vh = sticky?.clientHeight || window.innerHeight;
        const total = el.offsetHeight - vh;
        const scrolled = Math.min(Math.max(-rect.top, 0), total);
        setProgress(total > 0 ? scrolled / total : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  // Frame opacities — 4 frames spaced across progress 0..1
  const frameOpacity = (i: number) => {
    if (reduced) return i === 0 ? 1 : 0;
    // Last frame holds at full opacity for the final stretch so the logo
    // image has a clear dwell before the gallery slides over it.
    if (i === FRAMES.length - 1) {
      if (progress >= 0.78) return 1;
      if (progress <= 0.62) return 0;
      return (progress - 0.62) / (0.78 - 0.62);
    }
    const step = 1 / (FRAMES.length - 1);
    const center = i * step;
    const d = Math.abs(progress - center);
    // Hold the active frame at full opacity inside its window; only fade
    // across a narrow band at the edges so neighbouring frames never bleed.
    const fadeBand = step * 0.18; // ~6% of total scroll
    const hold = step / 2 - fadeBand;
    if (d <= hold) return 1;
    if (d >= step / 2) return 0;
    return Math.max(0, 1 - (d - hold) / fadeBand);
  };

  // Headlines only cycle across the first 3 frames (progress 0..0.75).
  // Last quarter (frame 4 / logo) shows no headline.
  // Tie this to the actual opacity of the logo frame so headlines disappear
  // as soon as the logo image starts taking over, not at a hard threshold.
  const inLastFrame = frameOpacity(FRAMES.length - 1) > 0.25;
  const headlineIndex = reduced
    ? 0
    : Math.min(
        headlines.length - 1,
        Math.floor((progress / 0.78) * headlines.length * 0.999)
      );

  return (
    <section
      id="top"
      ref={sectionRef}
      data-screen-label="Hero"
      className="relative bg-[#050608]"
      style={{ height: reduced ? "var(--yk-vh)" : "calc(var(--yk-vh) * 5.1)" }}
    >
      <div
        className="sticky top-0 overflow-hidden bg-black"
        style={{ height: "var(--yk-vh)" }}
      >
        {FRAMES.map((f, i) => (
          <img
            key={f.src}
            src={f.src}
            alt={f.alt}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 w-full h-full object-cover will-change-[opacity,transform] ${
              reduced ? "" : "animate-yk-kenburns"
            }`}
            style={{
              opacity: frameOpacity(i),
              zIndex: frameOpacity(i) > 0.5 ? 2 : 1,
              transition: reduced ? "none" : "opacity 350ms ease",
              animationDelay: reduced ? undefined : `${i * -3.5}s`,
              backfaceVisibility: "hidden",
            }}
          />
        ))}

        {/* Cinematic vignette */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(125% 85% at 50% 42%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.6) 100%), linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 58%, rgba(5,6,8,0.92) 100%)",
          }}
        />

        {/* Headlines */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {headlines.map((h, i) => (
            <h1
              key={i}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 m-0 text-center font-display text-foreground"
              style={{
                width: "min(92vw, 1180px)",
                fontWeight: 300,
                fontSize: "clamp(42px, 8.2vw, 132px)",
                lineHeight: 0.98,
                letterSpacing: "-0.012em",
                textShadow: "0 6px 48px rgba(0,0,0,0.65)",
                opacity: !inLastFrame && i === headlineIndex ? 1 : 0,
                transition: "opacity 600ms ease",
              }}
            >
              {h.plain}
              <em style={{ fontStyle: "italic", fontWeight: 400 }}>{h.em}</em>
              {h.tail}
            </h1>
          ))}
        </div>

        {/* Scroll cue */}
        <div
          className="absolute left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-3 pointer-events-none"
          style={{ bottom: "5vh", opacity: 1 - Math.min(1, progress * 8) }}
        >
          <span className="font-body text-[10.5px] tracking-[0.34em] uppercase text-[hsl(34_12%_78%)]">
            Scroll
          </span>
          <span
            className="w-px h-12 animate-yk-bob"
            style={{
              background: "linear-gradient(hsl(34 12% 78%), rgba(207,200,190,0))",
            }}
          />
        </div>
      </div>
    </section>
  );
}