import { describe, expect, it } from "vitest";
import { addressSchema, formatAddress } from "@/lib/address";

const valid = {
  house: "12-B, Naranpura",
  society: "Shreeji Heights",
  state: "Gujarat",
  district: "Ahmedabad",
  pinCode: "380013",
};

describe("shipping address", () => {
  it("accepts a full address and writes it as one line", () => {
    const parsed = addressSchema.parse({ ...valid, landmark: "Opp. Phoenix Mall" });
    expect(formatAddress(parsed)).toBe(
      "12-B, Naranpura, Shreeji Heights, Opp. Phoenix Mall, Ahmedabad, Gujarat, 380013",
    );
  });

  it("lets the customer leave the landmark out", () => {
    const parsed = addressSchema.parse(valid);
    expect(parsed.landmark).toBeUndefined();
    expect(formatAddress(parsed)).toBe(
      "12-B, Naranpura, Shreeji Heights, Ahmedabad, Gujarat, 380013",
    );
  });

  it("rejects a pin code that is not exactly 6 digits", () => {
    expect(addressSchema.safeParse({ ...valid, pinCode: "38001" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, pinCode: "3800133" }).success).toBe(false);
  });

  it("requires house, society, state and district to be filled in", () => {
    for (const key of ["house", "society", "state", "district"] as const) {
      expect(addressSchema.safeParse({ ...valid, [key]: "   " }).success).toBe(false);
    }
  });
});
