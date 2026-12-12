import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { ShirtColor } from "./catalog";
import type { PrintSize } from "./print-sizes";
import { MAX_LINES, MAX_QTY } from "./order-limits";

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  color: ShirtColor;
  size: string;
  qty: number;
  image: string; // product art or custom design data URL
  custom?: boolean;
  stitchElements?: number;
  printSize?: PrintSize;
}

interface CartCtx {
  items: CartItem[];
  gift: boolean;
  setGift: (v: boolean) => void;
  add: (item: Omit<CartItem, "key" | "qty">, options?: { openCart: boolean }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
}
const Ctx = createContext<CartCtx | null>(null);
const KEY = "foryou-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [gift, setGift] = useState(false);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw) as { items?: CartItem[]; gift?: boolean };
        setItems(d.items ?? []);
        setGift(!!d.gift);
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ items, gift }));
    } catch {
      /* storage full */
    }
  }, [items, gift, loaded]);

  const add: CartCtx["add"] = (item, options) => {
    setItems((prev) => {
      if (!item.custom) {
        const found = prev.find(
          (p) =>
            p.productId === item.productId &&
            p.size === item.size &&
            (p.printSize ?? "Full shirt") === (item.printSize ?? "Full shirt") &&
            !p.custom,
        );
        if (found)
          return prev.map((p) => (p === found ? { ...p, qty: Math.min(MAX_QTY, p.qty + 1) } : p));
      }
      if (prev.length >= MAX_LINES) return prev;
      return [
        ...prev,
        { ...item, key: `${item.productId}-${item.size}-${crypto.randomUUID()}`, qty: 1 },
      ];
    });
    setOpen(options?.openCart ?? true);
  };
  return (
    <Ctx.Provider
      value={{
        items,
        gift,
        setGift,
        add,
        open,
        setOpen,
        setQty: (key, qty) =>
          setItems((p) =>
            p.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : i)),
          ),
        remove: (key) => setItems((p) => p.filter((i) => i.key !== key)),
        clear: () => {
          setItems([]);
          setGift(false);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
