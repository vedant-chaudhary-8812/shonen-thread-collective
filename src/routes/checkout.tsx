import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CheckCircle2, QrCode, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/cart";
import type { PaymentMethod } from "@/lib/payment";
import { calcTotals, inr } from "@/lib/pricing";
import { createOrder, getQrUrl } from "@/lib/orders.functions";
// Bundled fallback QR; optional so the build works before the file is added. Admins can also upload one.
const BUNDLED_QR =
  Object.values(
    import.meta.glob<string>("../assets/fampay-qr.jpg", { eager: true, import: "default" }),
  )[0] ?? null;
import { compressImage } from "@/lib/images";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout – For You" },
      {
        name: "description",
        content:
          "Pay by UPI QR and confirm your order with the payer's name or payment screenshot.",
      },
      { property: "og:title", content: "Checkout – For You" },
      {
        property: "og:description",
        content:
          "Pay by UPI QR and confirm your order with the payer's name or payment screenshot.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

// Vercel rejects request bodies above ~4.5 MB; keep a margin for the rest of the order.
const MAX_PAYLOAD_CHARS = 4_000_000;

function Checkout() {
  const { items, gift, clear } = useCart();
  const t = calcTotals(items, gift);
  const fetchQr = useServerFn(getQrUrl);
  const qr = useQuery({ queryKey: ["qr"], queryFn: () => fetchQr() });
  const save = useServerFn(createOrder);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    house: "",
    landmark: "",
    society: "",
    district: "",
    state: "",
    pinCode: "",
    upiTxnId: "",
  });
  const [shot, setShot] = useState<string | null>(null);
  const paymentMethod: PaymentMethod = "upi";
  const [done, setDone] = useState<{
    id: string;
    total: number;
    paymentMethod: PaymentMethod;
  } | null>(null);
  const m = useMutation({
    mutationFn: save,
    onSuccess: (r) => {
      setDone(r);
      clear();
    },
    onError: (e) =>
      toast.error(
        e instanceof Error && e.message.startsWith("Invalid cart item")
          ? "Something in your cart is no longer available. Please remove it and try again."
          : "Couldn't place your order. Please check your details and try again.",
      ),
  });

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-primary" />
        <h1 className="mt-4 text-3xl font-bold">Order Confirmed!</h1>
        <p className="mt-2 text-muted-foreground">
          Thank you! We'll verify your payment of {inr(done.total)} and start printing.
        </p>
        <p className="mt-4 rounded-lg bg-secondary p-3 font-mono text-sm">
          Order ID: {done.id.slice(0, 8).toUpperCase()}
        </p>
        <Button asChild className="mt-6">
          <Link to="/shop">Continue Shopping</Link>
        </Button>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Button asChild className="mt-6">
          <Link to="/shop">Shop T-Shirts</Link>
        </Button>
      </div>
    );
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.upiTxnId.trim() && !shot) {
      toast.error("Enter who made the transaction or upload a payment screenshot");
      return;
    }
    const payloadChars =
      (shot?.length ?? 0) + items.reduce((n, i) => n + (i.custom ? i.image.length : 0), 0);
    if (payloadChars > MAX_PAYLOAD_CHARS) {
      toast.error(
        "Your custom designs are too large to send in one order. Please split them into separate orders.",
      );
      return;
    }
    m.mutate({
      data: {
        name: form.name,
        phone: form.phone,
        gift,
        paymentMethod,
        address: {
          house: form.house,
          society: form.society,
          district: form.district,
          state: form.state,
          pinCode: form.pinCode,
          ...(form.landmark.trim() ? { landmark: form.landmark.trim() } : {}),
        },
        ...(form.upiTxnId.trim() ? { upiTxnId: form.upiTxnId.trim() } : {}),
        ...(shot ? { screenshot: shot } : {}),
        items: items.map((i) => ({
          productId: i.productId,
          color: i.color,
          size: i.size as "S" | "M" | "L" | "XL",
          qty: i.qty,
          ...(i.printSize && i.printSize !== "Full shirt" ? { printSize: i.printSize } : {}),
          ...(i.custom ? { design: i.image } : {}),
          ...(i.stitchElements !== undefined ? { stitchElements: i.stitchElements } : {}),
        })),
      },
    });
  };
  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:px-8">
      <div className="rounded-2xl bg-ink p-6 text-center text-ink-foreground">
        <h1 className="text-2xl font-bold">Scan & Pay with FamPay</h1>
        <p className="mt-1 text-sm opacity-70">Pay the exact amount below using any UPI app</p>
        <div className="mx-auto mt-6 grid aspect-square w-64 place-items-center overflow-hidden rounded-xl bg-background">
          {qr.isLoading ? (
            <QrCode className="h-12 w-12 text-muted-foreground" />
          ) : (qr.data?.url ?? BUNDLED_QR) ? (
            <img
              src={(qr.data?.url ?? BUNDLED_QR)!}
              alt="FamPay payment QR code"
              className="h-full w-full object-contain"
            />
          ) : (
            <p className="p-6 text-sm text-foreground">
              The payment QR is being updated. Please contact us on Instagram or by phone to pay.
            </p>
          )}
        </div>
        <p className="mt-6 text-sm opacity-70">Amount to pay</p>
        <p className="text-4xl font-black text-crown">{inr(t.total)}</p>
        <div className="mx-auto mt-4 max-w-xs space-y-1 text-left text-sm opacity-80">
          <div className="flex justify-between">
            <span>{t.shirtCount} T-shirt(s)</span>
            <span>{inr(t.subtotal)}</span>
          </div>
          {t.gift > 0 && (
            <div className="flex justify-between">
              <span>Surprise gift</span>
              <span>{inr(t.gift)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{t.shipping ? inr(t.shipping) : "FREE"}</span>
          </div>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-2xl font-bold">Confirm Your Order</h2>
        <div>
          <p className="text-sm font-semibold">Payment Method</p>
          <div className="mt-2 flex items-start gap-3 rounded-xl border p-4">
            <QrCode className="mt-0.5 h-5 w-5 text-primary" />
            <span>
              <span className="block font-semibold">UPI / QR Payment</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Pay now using any UPI app
              </span>
            </span>
          </div>
        </div>
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" required maxLength={100} value={form.name} onChange={set("name")} />
        </div>
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            required
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
            }
            placeholder="e.g. 9876543210"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Enter your 10-digit mobile number, e.g. 9876543210 or 1234567890.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Shipping Address</p>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="house">House / Plot No.</Label>
              <Input
                id="house"
                required
                maxLength={120}
                value={form.house}
                onChange={set("house")}
                placeholder="e.g. 12-B"
              />
            </div>
            <div>
              <Label htmlFor="society">Society</Label>
              <Input
                id="society"
                required
                maxLength={120}
                value={form.society}
                onChange={set("society")}
                placeholder="e.g. Shreeji Heights"
              />
            </div>
            <div>
              <Label htmlFor="landmark">Landmark (optional)</Label>
              <Input
                id="landmark"
                maxLength={120}
                value={form.landmark}
                onChange={set("landmark")}
                placeholder="e.g. Opp. Phoenix Mall"
              />
            </div>
            <div>
              <Label htmlFor="district">District</Label>
              <Input
                id="district"
                required
                maxLength={60}
                value={form.district}
                onChange={set("district")}
                placeholder="e.g. Ahmedabad"
              />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                required
                maxLength={60}
                value={form.state}
                onChange={set("state")}
                placeholder="e.g. Gujarat"
              />
            </div>
            <div>
              <Label htmlFor="pin">Pin Code</Label>
              <Input
                id="pin"
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={form.pinCode}
                onChange={set("pinCode")}
                placeholder="e.g. 380013"
              />
            </div>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium">Ordered T-Shirt Sizes</p>
          <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
            {items.map((i) => (
              <li key={i.key}>
                {i.name} · {i.size} · Qty {i.qty}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Label htmlFor="upi">Transaction done by</Label>
          <Input
            id="upi"
            maxLength={60}
            value={form.upiTxnId}
            onChange={set("upiTxnId")}
            placeholder="Enter the payer's full name"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Enter the name of the person who made the UPI payment.
          </p>
        </div>
        <div>
          <Label htmlFor="shot">Or upload payment screenshot</Label>
          <label
            htmlFor="shot"
            className="mt-1 flex cursor-pointer items-center gap-3 rounded-md border border-dashed p-3 text-sm text-muted-foreground"
          >
            {shot ? (
              <img src={shot} alt="Payment screenshot" className="h-14 w-14 rounded object-cover" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
            {shot ? "Screenshot added — tap to change" : "Choose image"}
          </label>
          <input
            id="shot"
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              e.target.value = "";
              if (!f.type.startsWith("image/")) {
                toast.error("Please choose an image file");
                return;
              }
              if (f.size > 15 * 1024 * 1024) {
                toast.error("Screenshot must be under 15MB");
                return;
              }
              try {
                setShot(await compressImage(f));
              } catch {
                toast.error("Could not read that image. Try a PNG or JPG screenshot.");
              }
            }}
          />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={m.isPending}>
          {m.isPending ? "Placing order..." : `Confirm Order · ${inr(t.total)}`}
        </Button>
      </form>
    </div>
  );
}
