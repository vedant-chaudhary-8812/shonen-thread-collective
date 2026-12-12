import { z } from "zod";

/**
 * Keeps only the digits and drops a leading country code, so "+91 98765 43210",
 * "98765-43210" and "9876543210" all resolve to the same 10-digit number.
 */
export const normalizePhone = (raw: string) =>
  raw
    .replace(/[\s\-().]/g, "")
    .replace(/^\+?91(?=\d{10}$)/, "")
    .replace(/^\+/, "");

export const phoneSchema = z
  .string()
  .trim()
  .refine((v) => /^\d{10}$/.test(normalizePhone(v)), { message: "Enter a 10-digit mobile number" });
