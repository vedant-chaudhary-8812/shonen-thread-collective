import { describe, expect, it } from "vitest";
import { COLLECTIONS, CUSTOM_SHIRT_COLORS, EMBROIDERY_PRODUCTS, PRODUCTS } from "@/lib/catalog";
import { EXTRA_DESIGNS } from "@/lib/catalog-designs";
import { linePrice } from "@/lib/pricing";
import { COLLECTION_PRINT_SIZES } from "@/lib/print-sizes";

describe("anime collection variety", () => {
  for (const collection of COLLECTIONS) {
    // 10 designs per collection once every image file is in src/assets; designs whose
    // file is missing are skipped, so count what is available (at least the 4 bundled).
    it(`${collection.name} offers every available design in 5 colours`, () => {
      const designs = 1 + (EXTRA_DESIGNS[collection.slug]?.length ?? 0);
      const products = PRODUCTS.filter((p) => p.collection === collection.slug);
      expect(designs).toBeGreaterThanOrEqual(4);
      expect(designs).toBeLessThanOrEqual(10);
      expect(products).toHaveLength(designs * 5);
      expect(new Set(products.map((p) => p.image)).size).toBe(designs);
      expect(new Set(products.map((p) => p.color)).size).toBe(5);
      expect(new Set(products.map((p) => p.id)).size).toBe(designs * 5);
    });
    it(`${collection.name} keeps stable product IDs for designs`, () => {
      for (const d of EXTRA_DESIGNS[collection.slug] ?? []) {
        expect(PRODUCTS.some((p) => p.id === `${collection.slug}-design-${d.index}-white`)).toBe(
          true,
        );
      }
    });
  }
  it("offers only Small and Medium prints for collection designs", () => {
    expect(COLLECTION_PRINT_SIZES).toEqual(["Small", "Medium"]);
  });
  it("offers only White and Black in the customizer", () => {
    expect(CUSTOM_SHIRT_COLORS.map((c) => c.id)).toEqual(["white", "black"]);
  });
  for (const collection of COLLECTIONS) {
    it(`${collection.name} embroidery offers the same design in black and white at the design price`, () => {
      const black = EMBROIDERY_PRODUCTS.find((p) => p.id === `emb-${collection.slug}`);
      const white = EMBROIDERY_PRODUCTS.find((p) => p.id === `emb-${collection.slug}-white`);
      expect(black).toBeDefined();
      expect(white).toBeDefined();
      expect(white?.color).toBe("white");
      expect(black?.color).toBe("black");
      expect(white?.image).toBe(black?.image);
      expect(white?.price).toBe(black?.price);
      for (const product of [black, white]) {
        if (!product) throw new Error("Missing embroidery colour variant");
        expect(linePrice({ productId: product.id, color: product.color, size: "S" })).toBe(
          product.price,
        );
        expect(linePrice({ productId: product.id, color: product.color, size: "XL" })).toBe(
          product.price + 150,
        );
      }
    });
  }
});
