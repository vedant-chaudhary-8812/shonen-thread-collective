import type { ShirtColor } from "@/lib/catalog";
import white from "@/assets/collection-shirt-3d.webp";
import black from "@/assets/collection-shirt-black.webp";
import grey from "@/assets/collection-shirt-grey.webp";
import navy from "@/assets/collection-shirt-navy.webp";
import red from "@/assets/collection-shirt-red.webp";
import maroon from "@/assets/collection-shirt-maroon.webp";
import olive from "@/assets/collection-shirt-olive.webp";
import royal from "@/assets/collection-shirt-royal.webp";
import yellow from "@/assets/collection-shirt-yellow.webp";
import pink from "@/assets/collection-shirt-pink.webp";
import bottle from "@/assets/collection-shirt-bottle.webp";
import lavender from "@/assets/collection-shirt-lavender.webp";

const REALISTIC_SHIRTS: Record<ShirtColor, string> = {
  white,
  black,
  grey,
  navy,
  red,
  maroon,
  olive,
  royal,
  yellow,
  pink,
  bottle,
  lavender,
};

export const realisticShirt = (color: ShirtColor) => REALISTIC_SHIRTS[color];
