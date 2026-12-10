import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logoAsset from "@/assets/yk/logo.png.asset.json";

const navLinks = [
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
];

export function YkHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] transition-all duration-300"
      style={{
        padding: "20px clamp(20px, 4.5vw, 60px)",
        background: scrolled
          ? "rgba(6,7,11,0.45)"
          : "rgba(6,7,11,0.25)",
        backdropFilter: "blur(18px) saturate(140%)",
        WebkitBackdropFilter: "blur(18px) saturate(140%)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        boxShadow: scrolled ? "0 8px 32px rgba(0,0,0,0.25)" : "none",
      }}
    >
      <Link to="/" className="flex items-center no-underline" aria-label="Yemi Kings — home">
        <img
          src={logoAsset.url}
          alt="Yemi Kings"
          className="h-7 md:h-8 w-auto"
          style={{ filter: "brightness(0) invert(1)" }}
        />
      </Link>

      <button
        className="md:hidden text-foreground p-2"
        aria-label="Toggle menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="block w-5 h-px bg-current mb-1.5" />
        <span className="block w-5 h-px bg-current mb-1.5" />
        <span className="block w-3 h-px bg-current ml-auto" />
      </button>

      <nav className="hidden md:flex items-center justify-center gap-[clamp(16px,2.6vw,42px)]">
        {navLinks.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="font-body text-[11.5px] uppercase tracking-[0.22em] text-[hsl(34_12%_74%)] hover:text-foreground transition-colors no-underline"
          >
            {l.label}
          </a>
        ))}
      </nav>

      <Link
        to="/book"
        className="hidden md:inline-flex font-body text-[11.5px] uppercase tracking-[0.18em] text-foreground no-underline px-[22px] py-[11px] rounded-sm yk-cta-glow backdrop-blur-sm bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] transition-colors justify-self-end"
      >
        Book a session
      </Link>

      <nav
        className={`${
          open ? "flex" : "hidden"
        } md:hidden absolute md:static top-full inset-x-0 md:inset-auto bg-background/95 md:bg-transparent backdrop-blur md:backdrop-blur-0 flex-col md:flex-row items-center gap-4 md:gap-[clamp(16px,2.6vw,42px)] p-6 md:p-0 border-t md:border-0 border-white/5`}
      >
        {navLinks.map((l) => (
          <a
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className="font-body text-[11.5px] uppercase tracking-[0.22em] text-[hsl(34_12%_74%)] hover:text-foreground transition-colors no-underline"
          >
            {l.label}
          </a>
        ))}
        <Link
          to="/book"
          onClick={() => setOpen(false)}
          className="font-body text-[11.5px] uppercase tracking-[0.18em] text-foreground no-underline px-[22px] py-[11px] rounded-sm yk-cta-glow backdrop-blur-sm bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] transition-colors"
        >
          Book a session
        </Link>
      </nav>
    </header>
  );
}