import { describe, expect, it } from "vitest";
import { resolveOrderItem } from "@/lib/order-items";
import { sniffImageType } from "@/lib/orders.server";
import { imageDataSchema } from "@/lib/payment";

const base = { size: "M", qty: 1, hasDesign: false };

describe("order item validation", () => {
  it("takes the name from the catalog, not the client", () => {
    const r = resolveOrderItem({
      ...base,
      productId: "naruto-white",
      color: "white",
      printSize: "Small",
    });
    expect(r).toMatchObject({
      productId: "naruto-white",
      name: "Naruto · Naruto Legacy · Small print",
      custom: false,
    });
  });

  it("rejects unknown products and mismatched colours", () => {
    expect(resolveOrderItem({ ...base, productId: "free-shirt", color: "white" })).toBeTypeOf(
      "string",
    );
    expect(resolveOrderItem({ ...base, productId: "naruto-white", color: "black" })).toBeTypeOf(
      "string",
    );
  });

  it("rejects print sizes that collections do not offer", () => {
    expect(
      resolveOrderItem({
        ...base,
        productId: "naruto-white",
        color: "white",
        printSize: "Full shirt",
      }),
    ).toBeTypeOf("string");
  });

  it("requires a design for custom shirts and allows only white or black", () => {
    expect(resolveOrderItem({ ...base, productId: "custom-white", color: "white" })).toBeTypeOf(
      "string",
    );
    expect(
      resolveOrderItem({ ...base, productId: "custom-red", color: "red", hasDesign: true }),
    ).toBeTypeOf("string");
    expect(
      resolveOrderItem({ ...base, productId: "custom-black", color: "black", hasDesign: true }),
    ).toMatchObject({ custom: true, name: "Custom Design Tee" });
  });

  it("requires design elements for custom embroidery", () => {
    expect(
      resolveOrderItem({ ...base, productId: "custom-emb-white", color: "white", hasDesign: true }),
    ).toBeTypeOf("string");
    expect(
      resolveOrderItem({
        ...base,
        productId: "custom-emb-white",
        color: "white",
        hasDesign: true,
        stitchElements: 2,
      }),
    ).toMatchObject({ name: "Custom Embroidered Tee", stitchElements: 2 });
  });

  it("does not accept uploaded designs on ready-made shirts", () => {
    expect(
      resolveOrderItem({ ...base, productId: "naruto-white", color: "white", hasDesign: true }),
    ).toBeTypeOf("string");
  });
});

describe("image upload checks", () => {
  it("accepts only PNG, JPEG and WebP data URLs", () => {
    expect(imageDataSchema.safeParse("data:image/png;base64,iVBORw0KGgo=").success).toBe(true);
    expect(imageDataSchema.safeParse("data:image/svg+xml;base64,PHN2Zz4=").success).toBe(false);
    expect(imageDataSchema.safeParse("data:text/html;base64,PGgxPg==").success).toBe(false);
  });

  it("detects the real file type from its bytes", () => {
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
      "image/png",
    );
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
    expect(sniffImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });
});
