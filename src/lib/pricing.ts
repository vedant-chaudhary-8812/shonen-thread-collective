export const SHIRT_PRICE = 399;
export const PRINT_COST = 199;
export const PROFIT_PER_SHIRT = SHIRT_PRICE - PRINT_COST;
export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_FEE = 79;
export const GIFT_PRICE = 299;

export const SHIRT_SIZES = ["S", "M", "L", "XL"] as const;
// Each larger garment size adds ₹50 to the colour/design base price.
export const SIZE_SURCHARGES: Record<string, number> = { S: 0, M: 50, L: 100, XL: 150 };
export const sizeSurcharge = (size?: string) => SIZE_SURCHARGES[size ?? "S"] ?? 0;

// Price per T-shirt by colour (ready-made and custom). Unknown colours fall back to SHIRT_PRICE.
export const COLOR_PRICES: Record<string, number> = {
  white: 399,
  black: 449,
  grey: 399,
  navy: 449,
  red: 429,
  maroon: 449,
  olive: 449,
  royal: 429,
  yellow: 429,
  pink: 429,
  bottle: 449,
  lavender: 449,
};
export const CUSTOM_PRICE = 599;
export const priceFor = (color: string, custom?: boolean | undefined) =>
  custom ? CUSTOM_PRICE : (COLOR_PRICES[color] ?? SHIRT_PRICE);

// Embroidered ready-made shirts, by product id.
export const EMBROIDERY_PRICES: Record<string, number> = {
  "emb-naruto": 1599,
  "emb-dragon-ball": 1799,
  "emb-one-piece": 1799,
  "emb-jujutsu-kaisen": 1999,
  "emb-demon-slayer": 1999,
  "emb-naruto-white": 1599,
  "emb-dragon-ball-white": 1799,
  "emb-one-piece-white": 1799,
  "emb-jujutsu-kaisen-white": 1999,
  "emb-demon-slayer-white": 1999,
};
export const EMBROIDERY_MIN = 1599;
export const EMBROIDERY_MAX = 1999;
// Custom embroidery price grows with design elements: 1 → ₹1599, 2 → ₹1799, 3+ → ₹1999.
export const customEmbroideryPrice = (elements: number) =>
  Math.min(EMBROIDERY_MAX, EMBROIDERY_MIN + 200 * Math.max(0, elements - 1));

export interface PriceLine {
  qty: number;
  color: string;
  size?: string | undefined;
  productId?: string | undefined;
  custom?: boolean | undefined;
  stitchElements?: number | undefined;
}

export function linePrice(l: Omit<PriceLine, "qty">) {
  const extra = sizeSurcharge(l.size);
  if (l.productId?.startsWith("custom-emb"))
    return customEmbroideryPrice(l.stitchElements ?? 1) + extra;
  if (l.productId && l.productId in EMBROIDERY_PRICES)
    return (EMBROIDERY_PRICES[l.productId] ?? EMBROIDERY_MIN) + extra;
  return priceFor(l.color, l.custom) + extra;
}

export function calcTotals(lines: PriceLine[], gift: boolean) {
  const shirtCount = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * linePrice(l), 0);
  const giftAmount = gift && shirtCount > 0 ? GIFT_PRICE : 0;
  const shipping = shirtCount === 0 || subtotal > FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  return {
    shirtCount,
    subtotal,
    gift: giftAmount,
    shipping,
    total: subtotal + giftAmount + shipping,
  };
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
