import naruto from "@/assets/col-naruto.jpg";
import dragonball from "@/assets/col-dragonball.jpg";
import onepiece from "@/assets/col-onepiece.jpg";
import jjk from "@/assets/col-jjk.jpg";
import demonslayer from "@/assets/col-demonslayer.jpg";
import { EMBROIDERY_PRICES, SHIRT_SIZES, priceFor } from "./pricing";
import { EXTRA_DESIGNS } from "./catalog-designs";

export type ShirtColor =
  | "white"
  | "black"
  | "grey"
  | "navy"
  | "red"
  | "maroon"
  | "olive"
  | "royal"
  | "yellow"
  | "pink"
  | "bottle"
  | "lavender";
export const SHIRT_COLORS: { id: ShirtColor; label: string; hex: string }[] = [
  { id: "white", label: "White", hex: "#f4f4f2" },
  { id: "black", label: "Black", hex: "#1b1b1f" },
  { id: "grey", label: "Grey", hex: "#9a9ca1" },
  { id: "navy", label: "Navy", hex: "#1f2a4a" },
  { id: "red", label: "Red", hex: "#c8202f" },
  { id: "maroon", label: "Maroon", hex: "#6b1a2a" },
  { id: "olive", label: "Olive", hex: "#5c6332" },
  { id: "royal", label: "Royal Blue", hex: "#2449b8" },
  { id: "yellow", label: "Yellow", hex: "#f2c230" },
  { id: "pink", label: "Pink", hex: "#f2a7c3" },
  { id: "bottle", label: "Bottle Green", hex: "#1d4a35" },
  { id: "lavender", label: "Lavender", hex: "#b9a7e0" },
];
export const CUSTOM_SHIRT_COLORS = SHIRT_COLORS.filter((c) => c.id === "white" || c.id === "black");
export const SIZES = SHIRT_SIZES;

export interface Collection {
  slug: string;
  name: string;
  image: string;
}
export const COLLECTIONS: Collection[] = [
  { slug: "naruto", name: "Naruto", image: naruto },
  { slug: "dragon-ball", name: "Dragon Ball", image: dragonball },
  { slug: "one-piece", name: "One Piece", image: onepiece },
  { slug: "jujutsu-kaisen", name: "Jujutsu Kaisen", image: jjk },
  { slug: "demon-slayer", name: "Demon Slayer", image: demonslayer },
];

export interface Product {
  id: string;
  name: string;
  collection: string;
  color: ShirtColor;
  image: string;
  price: number;
  embroidery?: boolean;
}
const styles: { suffix: string; color: ShirtColor }[] = [
  { suffix: "Classic Tee", color: "white" },
  { suffix: "Shadow Tee", color: "black" },
  { suffix: "Midnight Tee", color: "navy" },
  { suffix: "Blaze Tee", color: "red" },
  { suffix: "Stone Tee", color: "grey" },
];
export const PRODUCTS: Product[] = COLLECTIONS.flatMap((c) =>
  styles.flatMap((s) =>
    [{ name: `${c.name} Legacy`, image: c.image, index: 0 }, ...(EXTRA_DESIGNS[c.slug] ?? [])].map(
      (design) => ({
        id:
          design.index === 0
            ? `${c.slug}-${s.color}`
            : `${c.slug}-design-${design.index}-${s.color}`,
        name: `${c.name} · ${design.name}`,
        collection: c.slug,
        color: s.color,
        image: design.image,
        price: priceFor(s.color),
      }),
    ),
  ),
);
export const colorHex = (c: ShirtColor) => SHIRT_COLORS.find((x) => x.id === c)?.hex ?? "#fff";

export const EMBROIDERY_PRODUCTS: Product[] = COLLECTIONS.flatMap((c) =>
  (["black", "white"] as const).map((color) => ({
    id: color === "black" ? `emb-${c.slug}` : `emb-${c.slug}-white`,
    name: `${c.name} Embroidered Tee`,
    collection: "embroidery",
    color,
    image: c.image,
    price: EMBROIDERY_PRICES[`emb-${c.slug}`] ?? 1599,
    embroidery: true,
  })),
);
export const ALL_PRODUCTS: Product[] = [...PRODUCTS, ...EMBROIDERY_PRODUCTS];
