import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { FREE_SHIPPING_ABOVE, calcTotals, linePrice, inr } from "@/lib/pricing";
import { TShirt } from "./TShirt";

export function CartSheet() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const t = calcTotals(items, false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Your Cart ({t.shirtCount})</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center text-sm text-muted-foreground">
            Your cart is empty.
            <Button asChild onClick={() => setOpen(false)}>
              <Link to="/shop">Start shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="-mx-6 flex-1 space-y-4 overflow-y-auto px-6">
              {items.map((i) => (
                <div
                  key={i.key}
                  className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 border-b pb-4"
                >
                  <div className="rounded-md bg-muted p-1">
                    <TShirt color={i.color} art={i.image} printSize={i.printSize ?? "Full shirt"} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{i.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {i.color} · Size {i.size}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        aria-label="Decrease"
                        onClick={() => setQty(i.key, i.qty - 1)}
                        className="rounded border p-1"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-sm">{i.qty}</span>
                      <button
                        aria-label="Increase"
                        onClick={() => setQty(i.key, i.qty + 1)}
                        className="rounded border p-1"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm font-semibold">{inr(linePrice(i) * i.qty)}</span>
                    <button aria-label="Remove" onClick={() => remove(i.key)}>
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 border-t pt-4 text-sm">
              <Row label="Subtotal" value={inr(t.subtotal)} />
              <Row label="Shipping" value={t.shipping === 0 ? "FREE" : inr(t.shipping)} />
              {t.shipping > 0 && (
                <p className="text-xs text-muted-foreground">
                  Add {inr(FREE_SHIPPING_ABOVE + 1 - t.subtotal)} more in shirts for free shipping.
                </p>
              )}
              <Row label="Total" value={inr(t.total)} bold />
              <Button asChild className="mt-3 w-full" size="lg" onClick={() => setOpen(false)}>
                <Link to="/checkout">Buy Now</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "pt-1 text-base font-bold" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
