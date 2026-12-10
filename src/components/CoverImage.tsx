import { CSSProperties, ImgHTMLAttributes } from "react";

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "style"> {
  position?: string | null;
  zoom?: number | null;
  /**
   * fit modes:
   * - "natural" : keep natural ratio (w-full h-auto) — full image, no crop, no bars
   * - "fit"     : show entire image inside a fixed-frame parent (centered, no crop)
   * - "contain" : classic object-contain inside fixed frame
   * - "cover"   : classic object-cover inside fixed frame
   */
  fit?: "contain" | "cover" | "natural" | "fit";
  imgClassName?: string;
  style?: CSSProperties;
  /** When true, ignore saved zoom/position (public thumbnails). */
  ignoreCrop?: boolean;
}

export function CoverImage({
  position,
  zoom,
  fit = "natural",
  imgClassName = "",
  className = "",
  style,
  ignoreCrop = false,
  ...img
}: Props) {
  const z = !ignoreCrop && typeof zoom === "number" && zoom > 0 ? zoom : 1;
  const pos = (!ignoreCrop && position) || "center";
  const transform = z !== 1 ? `scale(${z})` : undefined;

  let baseCls = "";
  let objectPosition: string | undefined;

  if (fit === "natural") {
    baseCls = "w-full h-auto block";
  } else if (fit === "fit") {
    baseCls = "max-w-full max-h-full w-auto h-auto object-contain";
  } else {
    baseCls = `w-full h-full object-${fit}`;
    objectPosition = pos;
  }

  return (
    <img
      {...img}
      className={`${baseCls} ${className} ${imgClassName}`.trim()}
      style={{
        objectPosition,
        transform,
        transformOrigin: pos,
        transition: transform ? "transform 700ms ease" : undefined,
        ...style,
      }}
    />
  );
}
