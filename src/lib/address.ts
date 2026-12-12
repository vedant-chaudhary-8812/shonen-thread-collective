import { z } from "zod";

export const addressSchema = z.object({
  house: z.string().trim().min(2, "House / Plot No. is required").max(120),
  landmark: z.string().trim().max(120).optional(),
  society: z.string().trim().min(2, "Society is required").max(120),
  state: z.string().trim().min(2, "State is required").max(60),
  district: z.string().trim().min(2, "District is required").max(60),
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Pin code must be 6 digits"),
});

export type AddressInput = z.infer<typeof addressSchema>;

export const formatAddress = (a: AddressInput) =>
  [a.house, a.society, a.landmark, a.district, a.state, a.pinCode].filter(Boolean).join(", ");
