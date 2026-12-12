import type { ReactNode } from "react";
import { type ShirtColor } from "@/lib/catalog";
import { PRINT_LAYOUTS, type PrintSize } from "@/lib/print-sizes";
import { realisticShirt } from "@/lib/realistic-shirts";

export const TEE_PATH =
  "M158 30 Q200 58 242 30 Q318 55 375 174 L348 215 Q320 232 289 218 L286 354 Q200 374 114 354 L111 218 Q80 232 52 215 L25 174 Q82 55 158 30 Z";
/** The design canvas and export share the realistic shirt's square dimensions and silhouette. */
export const PRINT_AREA = { left: 0, top: 0, width: 100, height: 100 };
export const SHIRT_BOX = { w: 400, h: 400 };

const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' preserveAspectRatio='none'><path d='${TEE_PATH}' fill='black'/></svg>`,
)}")`;

export function TShirt({
  color,
  children,
  art,
  printSize = "Full shirt",
  artAlt = "",
}: {
  color: ShirtColor;
  children?: ReactNode;
  art?: string;
  printSize?: PrintSize;
  artAlt?: string;
}) {
  return (
    <div className="relative aspect-square w-full">
      <img
        src={realisticShirt(color)}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ maskImage: MASK, maskSize: "100% 100%", maskRepeat: "no-repeat" }}
      >
        {art && <img src={art} alt={artAlt} loading="lazy" className={PRINT_LAYOUTS[printSize]} />}
        {children}
      </div>
    </div>
  );
}
