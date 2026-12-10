import { useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  alt?: string;
  watermark: string;
  className?: string;
  onClick?: () => void;
  onSuspectCapture?: (kind: string) => void;
}

/**
 * Image with anti-leak deterrents: diagonal repeating watermark overlay,
 * right-click disabled, blur on tab-blur, PrintScreen detection.
 * NOTE: browsers cannot truly block OS-level screenshots; this is deterrent + traceability.
 */
export function ProtectedImage({ src, alt, watermark, className, onClick, onSuspectCapture }: Props) {
  const [blurred, setBlurred] = useState(false);
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // Fetch image as blob so the source URL never appears in the DOM tree
  // and "Save image as…" / drag-to-desktop have nothing to grab.
  useEffect(() => {
    let revoke: string | null = null;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(src, { credentials: "omit", cache: "no-store" });
        const blob = await res.blob();
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        revoke = url;
        setBgUrl(url);
      } catch {
        if (!cancelled) setBgUrl(src); // fallback
      }
    })();
    return () => {
      cancelled = true;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [src]);

  useEffect(() => {
    const onBlur = () => setBlurred(true);
    const onFocus = () => setBlurred(false);
    const onVis = () => setBlurred(document.hidden);
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "PrintScreen" || (e.metaKey && e.shiftKey && ["3", "4", "5"].includes(k))) {
        setBlurred(true);
        onSuspectCapture?.("keystroke");
        setTimeout(() => setBlurred(false), 2500);
      }
    };
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("keyup", onKey);
    };
  }, [onSuspectCapture]);

  return (
    <div
      ref={ref}
      data-protected="1"
      className={`relative overflow-hidden select-none ${className ?? ""}`}
      onContextMenu={(e) => { e.preventDefault(); onSuspectCapture?.("contextmenu"); }}
      onDragStart={(e) => { e.preventDefault(); onSuspectCapture?.("drag"); }}
      onClick={onClick}
      style={{ WebkitUserSelect: "none", userSelect: "none" }}
    >
      {/* Render as background-image so there is no <img> to "save as" or drag */}
      <div
        role="img"
        aria-label={alt ?? ""}
        className={`w-full block transition-all duration-200 ${blurred ? "blur-2xl scale-105" : ""}`}
        style={{
          backgroundImage: bgUrl ? `url(${bgUrl})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          aspectRatio: "1 / 1",
          pointerEvents: "none",
        }}
      />
      {/* watermark overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex flex-wrap items-center justify-center opacity-30 mix-blend-overlay"
        style={{
          backgroundImage: `repeating-linear-gradient(-30deg, transparent 0 90px, rgba(255,255,255,0.06) 90px 91px)`,
        }}
      >
        <div className="absolute inset-0" style={{ transform: "rotate(-25deg)" }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="absolute w-full text-center text-white/60 text-[10px] tracking-[0.4em] uppercase font-mono"
                 style={{ top: `${i * 9}%` }}>
              {watermark} · YEMI KINGS · {watermark}
            </div>
          ))}
        </div>
      </div>
      {blurred && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-white/80 text-xs uppercase tracking-[0.3em]">
          Preview hidden
        </div>
      )}
    </div>
  );
}