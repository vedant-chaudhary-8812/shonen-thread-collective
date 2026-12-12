import { ALL_PRODUCTS, CUSTOM_SHIRT_COLORS, type ShirtColor } from "./catalog";
import { COLLECTION_PRINT_SIZES, type PrintSize } from "./print-sizes";

export { MAX_LINES, MAX_QTY } from "./order-limits";

export interface SubmittedItem {
  productId: string;
  color: string;
  size: string;
  qty: number;
  printSize?: string | undefined;
  stitchElements?: number | undefined;
  hasDesign: boolean;
}

export interface ResolvedItem {
  productId: string;
  name: string;
  color: ShirtColor;
  size: string;
  qty: number;
  custom: boolean;
  printSize?: PrintSize;
  stitchElements?: number;
}

const CUSTOM_COLORS = new Set<string>(CUSTOM_SHIRT_COLORS.map((c) => c.id));
const PRODUCTS_BY_ID = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));

/**
 * Checks a submitted cart line against the catalog and returns the line as the
 * server will store it. The display name comes from the catalog, never from the
 * client, so an order cannot claim one product while being priced as another.
 * Returns an error message for anything that does not match a real product.
 */
export function resolveOrderItem(item: SubmittedItem): ResolvedItem | string {
  const custom = /^custom-(emb-)?(white|black)$/.exec(item.productId);
  if (custom) {
    const embroidery = Boolean(custom[1]);
    const color = custom[2]!;
    if (item.color !== color || !CUSTOM_COLORS.has(color))
      return "Custom shirt colour does not match";
    if (!item.hasDesign) return "Custom shirt is missing its design";
    if (embroidery && item.stitchElements === undefined)
      return "Embroidery design elements missing";
    return {
      productId: item.productId,
      name: embroidery ? "Custom Embroidered Tee" : "Custom Design Tee",
      color: color as ShirtColor,
      size: item.size,
      qty: item.qty,
      custom: true,
      ...(embroidery ? { stitchElements: item.stitchElements! } : {}),
    };
  }

  const product = PRODUCTS_BY_ID.get(item.productId);
  if (!product) return "Unknown product";
  if (product.color !== item.color) return "Product colour does not match";
  if (item.hasDesign) return "Ready-made shirts cannot include an uploaded design";
  let printSize: PrintSize | undefined;
  if (item.printSize !== undefined) {
    printSize = COLLECTION_PRINT_SIZES.find((s) => s === item.printSize);
    if (!printSize) return "Unknown print size";
  }
  return {
    productId: product.id,
    name: printSize ? `${product.name} · ${printSize} print` : product.name,
    color: product.color,
    size: item.size,
    qty: item.qty,
    custom: false,
    ...(printSize ? { printSize } : {}),
  };
}
