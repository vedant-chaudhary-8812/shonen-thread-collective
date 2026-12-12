import type { ShirtColor } from "@/lib/catalog";
import { TShirt } from "./TShirt";

export function CollectionTShirt({
  color = "white",
  art,
  printSize = "Medium",
  artAlt = "",
}: {
  color?: ShirtColor;
  art: string;
  printSize?: "Small" | "Medium";
  artAlt?: string;
}) {
  return (
    <div className="overflow-hidden rounded-lg">
      <TShirt color={color} art={art} printSize={printSize} artAlt={artAlt} />
    </div>
  );
}
