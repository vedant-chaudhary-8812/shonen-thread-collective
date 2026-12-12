import { z } from "zod";

export const PAYMENT_METHODS = ["upi"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Image types accepted for uploads (designs, payment screenshots, QR). SVG is rejected on purpose. */
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
/** Largest single image accepted, as a base64 data URL (~5 MB of image bytes). */
export const MAX_IMAGE_DATA_URL_LENGTH = 7_000_000;

export const imageDataSchema = z
  .string()
  .max(MAX_IMAGE_DATA_URL_LENGTH, "Image is too large")
  .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/, "Unsupported image");

export const paymentFieldsSchema = z.object({
  paymentMethod: z.enum(PAYMENT_METHODS),
  upiTxnId: z.string().trim().max(60).optional(),
  screenshot: imageDataSchema.optional(),
});

export function validatePaymentDetails(
  data: z.infer<typeof paymentFieldsSchema>,
  ctx: z.RefinementCtx,
) {
  if (data.paymentMethod === "upi" && !data.upiTxnId && !data.screenshot) {
    ctx.addIssue({
      code: "custom",
      message: "Payer's name or screenshot required for UPI payment",
      path: ["upiTxnId"],
    });
  }
}

export const paymentDetailsSchema = paymentFieldsSchema.superRefine(validatePaymentDetails);
