import { useMemo, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

interface Props {
  value: string | null | undefined;
  onChange: (v: string) => void;
  zoom?: number | null;
  onZoomChange?: (z: number) => void;
  imageUrl?: string | null;
  aspect?: string; // tailwind aspect-* class
}

const parse = (v: string | null | undefined): [number, number] => {
  if (!v) return [50, 50];
  const m = v.match(/(-?\d+(?:\.\d+)?)\s*%?\s+(-?\d+(?:\.\d+)?)\s*%?/);
  if (!m) return [50, 50];
  return [Number(m[1]), Number(m[2])];
};

export function CoverFocus({
  value,
  onChange,
  zoom,
  onZoomChange,
  imageUrl,
  aspect = "aspect-[3/4]",
}: Props) {
  const [x, y] = useMemo(() => parse(value), [value]);
  const z = typeof zoom === "number" && zoom > 0 ? zoom : 1;
  const set = (nx: number, ny: number) => onChange(`${Math.round(nx)}% ${Math.round(ny)}%`);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handlePoint = (clientX: number, clientY: number) => {
    const el = boxRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    const ny = Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100));
    set(nx, ny);
  };

  return (
    <div className="space-y-3 border border-white/10 p-3 rounded">
      <div className="flex items-center justify-between">
        <Label className="text-xs uppercase tracking-wider text-white/70">
          Cover focus & zoom
        </Label>
        <button
          type="button"
          onClick={() => {
            onChange("50% 50%");
            onZoomChange?.(1);
          }}
          className="text-[10px] uppercase tracking-wider text-white/50 hover:text-white"
        >
          Reset
        </button>
      </div>

      {imageUrl && (
        <div
          ref={boxRef}
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            setDragging(true);
            handlePoint(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => dragging && handlePoint(e.clientX, e.clientY)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className={`${aspect} w-48 relative overflow-hidden border border-white/15 bg-card cursor-crosshair select-none touch-none`}
          title="Drag to set focal point"
        >
          <img
            src={imageUrl}
            alt=""
            draggable={false}
            className="w-full h-full object-contain pointer-events-none"
            style={{
              objectPosition: `${x}% ${y}%`,
              transform: `scale(${z})`,
              transformOrigin: `${x}% ${y}%`,
            }}
          />
          <div
            className="absolute w-4 h-4 rounded-full border-2 border-primary bg-primary/30 pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        </div>
      )}

      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-[10px] text-white/50 mb-1">
            <span>Horizontal</span>
            <span>{Math.round(x)}%</span>
          </div>
          <Slider value={[x]} min={0} max={100} step={1} onValueChange={(v) => set(v[0], y)} />
        </div>
        <div>
          <div className="flex justify-between text-[10px] text-white/50 mb-1">
            <span>Vertical</span>
            <span>{Math.round(y)}%</span>
          </div>
          <Slider value={[y]} min={0} max={100} step={1} onValueChange={(v) => set(x, v[0])} />
        </div>
        {onZoomChange && (
          <div>
            <div className="flex justify-between text-[10px] text-white/50 mb-1">
              <span>Zoom</span>
              <span>{z.toFixed(2)}×</span>
            </div>
            <Slider
              value={[z]}
              min={1}
              max={2.5}
              step={0.05}
              onValueChange={(v) => onZoomChange(v[0])}
            />
            <p className="text-[10px] text-white/40 mt-1">
              1.0× shows the whole picture. Raise to crop in, then drag to reposition.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
