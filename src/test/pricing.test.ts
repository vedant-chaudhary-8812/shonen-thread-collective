import { describe, expect, it } from "vitest";
import { SHIRT_SIZES, calcTotals, linePrice } from "@/lib/pricing";

describe("cart totals", () => {
  it("increases printed shirt prices for each larger garment size", () => {
    const prices = SHIRT_SIZES.map((size) => linePrice({ color: "white", size }));
    expect(prices).toEqual([399, 449, 499, 549]);
    expect(prices.every((price, i) => i === 0 || price > (prices[i - 1] ?? Infinity))).toBe(true);
  });
  it("adds the same size surcharge to colour-priced shirts", () => {
    expect(linePrice({ color: "black", size: "XL" })).toBe(599);
  });
  it("adds size pricing to custom printed shirts", () => {
    expect(SHIRT_SIZES.map((size) => linePrice({ color: "red", custom: true, size }))).toEqual([
      599, 649, 699, 749,
    ]);
  });
  it("adds size pricing to ready-made embroidery", () => {
    expect(linePrice({ color: "black", productId: "emb-demon-slayer", size: "XL" })).toBe(2149);
  });
  it("preserves design-element pricing when adding embroidery size charges", () => {
    expect(
      [1, 2, 3].map((stitchElements) =>
        linePrice({
          color: "white",
          productId: "custom-emb-white",
          custom: true,
          stitchElements,
          size: "L",
        }),
      ),
    ).toEqual([1699, 1899, 2099]);
  });
  it("includes size charges before quantity, shipping and gift calculation", () => {
    expect(calcTotals([{ qty: 2, color: "white", size: "XL" }], true)).toEqual({
      shirtCount: 2,
      subtotal: 1098,
      shipping: 0,
      gift: 299,
      total: 1397,
    });
  });
  it("prices embroidered shirts between ₹1599 and ₹1999", () => {
    expect(calcTotals([{ qty: 1, color: "black", productId: "emb-naruto" }], false).subtotal).toBe(
      1599,
    );
    expect(
      calcTotals([{ qty: 1, color: "black", productId: "emb-demon-slayer" }], false).subtotal,
    ).toBe(1999);
  });
  it("prices custom embroidery by design elements", () => {
    const p = (n: number) =>
      calcTotals(
        [
          {
            qty: 1,
            color: "white",
            productId: "custom-emb-white",
            custom: true,
            stitchElements: n,
          },
        ],
        false,
      ).subtotal;
    expect([p(1), p(2), p(3), p(6)]).toEqual([1599, 1799, 1999, 1999]);
  });
  it("charges ₹599 for a custom shirt", () => {
    expect(calcTotals([{ qty: 1, color: "black", custom: true }], false).subtotal).toBe(599);
  });
  it("prices each shirt by its colour", () => {
    expect(
      calcTotals(
        [
          { qty: 1, color: "black" },
          { qty: 1, color: "red" },
        ],
        false,
      ).subtotal,
    ).toBe(878);
  });
  it("charges ₹399 per shirt", () => {
    expect(calcTotals([{ qty: 2, color: "white" }], false).subtotal).toBe(798);
  });
  it("charges shipping at or below ₹999", () => {
    expect(calcTotals([{ qty: 2, color: "white" }], false).shipping).toBeGreaterThan(0);
  });
  it("ships free above ₹999", () => {
    const t = calcTotals([{ qty: 3, color: "white" }], false);
    expect(t.shipping).toBe(0);
    expect(t.total).toBe(1197);
  });
  it("adds ₹299 for the surprise gift", () => {
    expect(calcTotals([{ qty: 3, color: "white" }], true).total).toBe(1496);
  });
});
