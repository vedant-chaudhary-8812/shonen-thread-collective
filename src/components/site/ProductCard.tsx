import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SIZES, type Product } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { inr, linePrice, sizeSurcharge } from "@/lib/pricing";
import { CollectionTShirt } from "./CollectionTShirt";
import { toast } from "sonner";
import { COLLECTION_PRINT_SIZES } from "@/lib/print-sizes";

export function ProductCard({ p }: { p: Product }) {
  const [size, setSize] = useState<string>("M");
  const [printSize, setPrintSize] = useState<"Small" | "Medium">("Medium");
  const { add } = useCart();
  const navigate = useNavigate();
  const purchase = (buyNow: boolean) => {
    add(
      {
        productId: p.id,
        name: `${p.name} · ${printSize} print`,
        color: p.color,
        size,
        image: p.image,
        printSize,
      },
      { openCart: !buyNow },
    );
    if (buyNow) void navigate({ to: "/checkout" });
    else toast.success(`${p.name} (${size}) added to cart`);
  };
  return (
    <div className="flex flex-col rounded-lg border bg-card p-3 shadow-sm sm:p-4">
      <CollectionTShirt color={p.color} art={p.image} printSize={printSize} artAlt={p.name} />
      <h3 className="mt-3 text-sm font-bold">{p.name}</h3>
      <p className="text-xs capitalize text-muted-foreground">{p.color}</p>
      <p className="text-sm font-semibold text-primary">
        {inr(linePrice({ productId: p.id, color: p.color, size }))}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Size">
        {SIZES.map((s) => (
          <Button
            key={s}
            role="radio"
            aria-checked={size === s}
            title={`${s} · +${inr(sizeSurcharge(s))}`}
            variant="outline"
            onClick={() => setSize(s)}
            className={`h-8 w-9 px-0 text-xs font-semibold ${size === s ? "border-ink bg-ink text-ink-foreground" : "bg-background"}`}
          >
            {s}
          </Button>
        ))}
      </div>
      <label className="mt-3 text-xs font-semibold">
        Print size
        <select
          aria-label={`Print size for ${p.name} ${p.color}`}
          value={printSize}
          onChange={(e) => {
            const next = COLLECTION_PRINT_SIZES.find((s) => s === e.target.value);
            if (next) setPrintSize(next);
          }}
          className="mt-1 h-9 w-full min-w-0 rounded-md border bg-background px-2 text-xs text-foreground"
        >
          {COLLECTION_PRINT_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3 grid gap-2">
        <Button variant="outline" onClick={() => purchase(false)}>
          Add to Cart
        </Button>
        <Button onClick={() => purchase(true)}>Buy Now</Button>
      </div>
    </div>
  );
}
