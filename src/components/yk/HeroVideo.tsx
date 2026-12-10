import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const SRC =
  "https://res.cloudinary.com/dm9k1oaik/video/upload/v1782305470/yemi_kings_wqvdpm.mp4";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      v.pause();
      setPlaying(false);
    }
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onReady = () => setIsReady(true);
    const onError = () => setIsReady(true);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("canplaythrough", onReady);
    v.addEventListener("loadeddata", onReady);
    v.addEventListener("error", onError);
    if (v.readyState >= 3) setIsReady(true);
    const failsafe = window.setTimeout(() => setIsReady(true), 8000);
    return () => {
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("canplaythrough", onReady);
      v.removeEventListener("loadeddata", onReady);
      v.removeEventListener("error", onError);
      window.clearTimeout(failsafe);
    };
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  };

  return (
    <section
      data-screen-label="Reel"
      aria-hidden={!isReady}
      className="relative w-full bg-black"
    >
      <video
        ref={ref}
        src={SRC}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="w-full h-[80vh] object-cover transition-opacity duration-700"
        style={{
          opacity: isReady ? 1 : 0,
          willChange: "opacity",
          backfaceVisibility: "hidden",
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute bottom-4 right-4 h-9 w-9 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur flex items-center justify-center text-white transition"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-[1px]" />}
      </button>
    </section>
  );
}