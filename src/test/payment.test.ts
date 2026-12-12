import { describe, expect, it } from "vitest";
import { paymentDetailsSchema } from "@/lib/payment";

describe("payment details", () => {
  it("rejects Cash on Delivery for new orders", () => {
    expect(paymentDetailsSchema.safeParse({ paymentMethod: "cod" }).success).toBe(false);
  });

  it("rejects Cash on Delivery even with payment proof", () => {
    expect(
      paymentDetailsSchema.safeParse({ paymentMethod: "cod", upiTxnId: "412345678901" }).success,
    ).toBe(false);
  });

  it("requires a payer's name or screenshot for UPI payment", () => {
    expect(paymentDetailsSchema.safeParse({ paymentMethod: "upi" }).success).toBe(false);
    expect(paymentDetailsSchema.safeParse({ paymentMethod: "upi", upiTxnId: "   " }).success).toBe(
      false,
    );
  });

  it("accepts UPI payment with the name of the person who paid", () => {
    const result = paymentDetailsSchema.safeParse({
      paymentMethod: "upi",
      upiTxnId: "  Alex Shah  ",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.upiTxnId).toBe("Alex Shah");
  });

  it("accepts UPI payment with a transaction ID", () => {
    expect(
      paymentDetailsSchema.safeParse({ paymentMethod: "upi", upiTxnId: "412345678901" }).success,
    ).toBe(true);
  });

  it("accepts UPI payment with a screenshot instead of a transaction ID", () => {
    const screenshot = "data:image/png;base64,iVBORw0KGgo=";
    expect(paymentDetailsSchema.safeParse({ paymentMethod: "upi", screenshot }).success).toBe(true);
  });
});
