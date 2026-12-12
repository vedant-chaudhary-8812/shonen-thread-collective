import { describe, expect, it } from "vitest";
import { normalizePhone, phoneSchema } from "@/lib/phone";

describe("mobile number", () => {
  it("accepts a plain 10-digit number", () => {
    expect(phoneSchema.safeParse("9876543210").success).toBe(true);
  });

  it("accepts a number written with spaces, dashes or a +91 country code", () => {
    expect(normalizePhone("+91 98765 43210")).toBe("9876543210");
    expect(normalizePhone("98765-43210")).toBe("9876543210");
    expect(phoneSchema.safeParse("+91 98765 43210").success).toBe(true);
  });

  it("rejects numbers that are not 10 digits", () => {
    expect(phoneSchema.safeParse("987659962").success).toBe(false);
    expect(phoneSchema.safeParse("98765432100").success).toBe(false);
    expect(phoneSchema.safeParse("abcdefghij").success).toBe(false);
    expect(phoneSchema.safeParse("").success).toBe(false);
  });
});
