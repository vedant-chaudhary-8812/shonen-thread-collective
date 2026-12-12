import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { BUCKET, QR_PATH, signed, uploadDataUrl } from "./orders.server";
import { adminAuth } from "./admin-auth";
import { addressSchema, formatAddress } from "./address";
import { normalizePhone, phoneSchema } from "./phone";
import { imageDataSchema, paymentFieldsSchema, validatePaymentDetails } from "./payment";
import { SHIRT_SIZES, calcTotals } from "./pricing";
import { MAX_LINES, MAX_QTY, resolveOrderItem } from "./order-items";

export const ORDER_STATUSES = [
  "new",
  "paid",
  "printing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const orderSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    phone: phoneSchema,
    address: addressSchema,
    ...paymentFieldsSchema.shape,
    gift: z.boolean(),
    items: z
      .array(
        z.object({
          productId: z.string().max(80),
          color: z.string().max(20),
          size: z.enum(SHIRT_SIZES),
          qty: z.number().int().min(1).max(MAX_QTY),
          printSize: z.string().max(20).optional(),
          stitchElements: z.number().int().min(1).max(50).optional(),
          design: imageDataSchema.optional(),
        }),
      )
      .min(1)
      .max(MAX_LINES),
  })
  .superRefine(validatePaymentDetails);

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Every line must match a real catalog product; names and prices come from the server.
    const resolved = data.items.map((it) =>
      resolveOrderItem({ ...it, hasDesign: Boolean(it.design) }),
    );
    const invalid = resolved.find((r) => typeof r === "string");
    if (invalid) throw new Error(`Invalid cart item: ${invalid}`);
    const lines = resolved as Exclude<(typeof resolved)[number], string>[];

    const id = crypto.randomUUID();
    const items = [];
    for (const [i, line] of lines.entries()) {
      const design = data.items[i]!.design;
      const designPath = design
        ? await uploadDataUrl(design, `orders/${id}/design-${i + 1}`)
        : null;
      items.push({ ...line, designPath });
    }
    const screenshotPath =
      data.paymentMethod === "upi" && data.screenshot
        ? await uploadDataUrl(data.screenshot, `orders/${id}/payment`)
        : null;
    const t = calcTotals(lines, data.gift);
    const { error } = await supabaseAdmin.from("orders").insert({
      id,
      customer_name: data.name,
      phone: normalizePhone(data.phone),
      address: formatAddress(data.address),
      size: [...new Set(lines.map((l) => l.size))].join(", "),
      house_no: data.address.house,
      landmark: data.address.landmark ?? null,
      society: data.address.society,
      state: data.address.state,
      district: data.address.district,
      pin_code: data.address.pinCode,
      payment_method: data.paymentMethod,
      upi_txn_id: data.paymentMethod === "upi" ? (data.upiTxnId ?? null) : null,
      screenshot_path: screenshotPath,
      items,
      shirt_count: t.shirtCount,
      subtotal: t.subtotal,
      discount: t.gift,
      shipping: t.shipping,
      total: t.total,
    });
    if (error) {
      console.error("[orders] insert failed", error.message);
      throw new Error("Could not save order");
    }
    return { id, total: t.total, paymentMethod: data.paymentMethod };
  });

export const getQrUrl = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.storage.from(BUCKET).list("site");
    if (!data?.some((f) => f.name === "fampay-qr")) return { url: null as string | null };
    return { url: await signed(QR_PATH) };
  } catch {
    // Fall back to the bundled QR if storage is unreachable.
    return { url: null as string | null };
  }
});

/** Confirms the signed-in user is an admin. */
export const checkAdmin = createServerFn({ method: "POST" })
  .middleware([adminAuth])
  .handler(async ({ context }) => ({ email: context.admin.email }));

type StoredItem = {
  name: string;
  color: string;
  size: string;
  qty: number;
  custom?: boolean;
  printSize?: string;
  stitchElements?: number;
  designPath: string | null;
};

export const getOrders = createServerFn({ method: "POST" })
  .middleware([adminAuth])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) {
      console.error("[orders] load failed", error.message);
      throw new Error("Could not load orders");
    }
    const orders = await Promise.all(
      (rows ?? []).map(async (r) => {
        const items = (r.items as StoredItem[] | null) ?? [];
        return {
          id: r.id,
          createdAt: r.created_at,
          name: r.customer_name,
          phone: r.phone,
          address: r.address,
          size: r.size,
          status: r.status as OrderStatus,
          paymentMethod: r.payment_method,
          upiTxnId: r.upi_txn_id,
          screenshotUrl: await signed(r.screenshot_path),
          shirtCount: r.shirt_count,
          subtotal: r.subtotal,
          gift: r.discount,
          shipping: r.shipping,
          total: r.total,
          items: await Promise.all(
            items.map(async (it) => ({
              name: it.name,
              color: it.color,
              size: it.size,
              qty: it.qty,
              custom: !!it.custom,
              stitchElements: it.stitchElements ?? null,
              designUrl: await signed(it.designPath),
            })),
          ),
        };
      }),
    );
    return { orders };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([adminAuth])
  .inputValidator((d) => z.object({ id: z.uuid(), status: z.enum(ORDER_STATUSES) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("orders")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) {
      console.error("[orders] status update failed", error.message);
      throw new Error("Could not update order");
    }
    return { ok: true };
  });

export const uploadQr = createServerFn({ method: "POST" })
  .middleware([adminAuth])
  .inputValidator((d) => z.object({ image: imageDataSchema }).parse(d))
  .handler(async ({ data }) => {
    await uploadDataUrl(data.image, QR_PATH, { exactPath: true });
    return { ok: true };
  });
