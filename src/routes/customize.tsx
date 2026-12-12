import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ImagePlus, Trash2, Type } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CUSTOM_SHIRT_COLORS, SIZES, type ShirtColor } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import {
  CUSTOM_PRICE,
  EMBROIDERY_MIN,
  EMBROIDERY_MAX,
  linePrice,
  sizeSurcharge,
  inr,
} from "@/lib/pricing";
import { SHIRT_BOX, TEE_PATH, TShirt } from "@/components/site/TShirt";

export const Route = createFileRoute("/customize")({
  head: () => ({
    meta: [
      { title: "Design Your Own T-Shirt – For You" },
      {
        name: "description",
        content:
          "Custom printed T-shirts from ₹599 and embroidery from ₹1,599, priced by design and shirt size.",
      },
      { property: "og:title", content: "Design Your Own T-Shirt – For You" },
      {
        property: "og:description",
        content: "Create your For You shirt with pricing based on design and T-shirt size.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Customize,
});

const FONTS = ["Bangers", "Permanent Marker", "Kaushan Script", "Roboto"];
// All-over print: the design canvas is the whole shirt box
const AREA_RATIO = SHIRT_BOX.h / SHIRT_BOX.w;

type Layer = {
  id: string;
  kind: "image" | "text";
  x: number; // center, fraction of area width
  y: number; // center, fraction of area height
  w: number; // width fraction (image) / font size fraction of area width (text)
  src?: string;
  aspect?: number; // h/w for images
  text?: string;
  font?: string;
  color?: string;
};

function Customize() {
  const [color, setColor] = useState<ShirtColor>("white");
  const [size, setSize] = useState<string>("M");
  const [method, setMethod] = useState<"print" | "embroidery">("print");
  const [layers, setLayers] = useState<Layer[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { add } = useCart();
  const navigate = useNavigate();
  const selected = layers.find((l) => l.id === sel);
  const update = (id: string, p: Partial<Layer>) =>
    setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)));

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      toast.error("Image must be under 8MB");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      const src = r.result as string;
      const img = new Image();
      img.onload = () => {
        const id = crypto.randomUUID();
        setLayers((ls) => [
          ...ls,
          {
            id,
            kind: "image",
            x: 0.5,
            y: 0.5,
            w: 1,
            src,
            aspect: img.naturalHeight / img.naturalWidth,
          },
        ]);
        setSel(id);
      };
      img.src = src;
    };
    r.readAsDataURL(f);
  };
  const addText = () => {
    const id = crypto.randomUUID();
    setLayers((ls) => [
      ...ls,
      {
        id,
        kind: "text",
        x: 0.5,
        y: 0.8,
        w: 0.1,
        text: "Your Text",
        font: "Bangers",
        color: color === "white" ? "#111111" : "#ffffff",
      },
    ]);
    setSel(id);
  };

  const startDrag = (e: React.PointerEvent, l: Layer, mode: "move" | "resize") => {
    e.preventDefault();
    e.stopPropagation();
    setSel(l.id);
    const area = areaRef.current;
    if (!area) return;
    const rect = area.getBoundingClientRect();
    const sx = e.clientX,
      sy = e.clientY,
      ox = l.x,
      oy = l.y,
      ow = l.w;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / rect.width,
        dy = (ev.clientY - sy) / rect.height;
      if (mode === "move")
        update(l.id, {
          x: Math.min(1, Math.max(0, ox + dx)),
          y: Math.min(1, Math.max(0, oy + dy)),
        });
      else
        update(l.id, {
          w: Math.max(l.kind === "text" ? 0.04 : 0.1, ow + (l.kind === "text" ? dx * 0.3 : dx * 2)),
        });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const exportDesign = async () => {
    const W = 1120,
      H = Math.round(W * AREA_RATIO);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("Could not prepare design canvas");
    ctx.save();
    ctx.scale(W / SHIRT_BOX.w, H / SHIRT_BOX.h);
    ctx.clip(new Path2D(TEE_PATH));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const l of layers) {
      if (l.kind === "image" && l.src) {
        const img = new Image();
        img.src = l.src;
        await img.decode();
        const w = l.w * W,
          h = w * (l.aspect ?? 1);
        ctx.drawImage(img, l.x * W - w / 2, l.y * H - h / 2, w, h);
      } else if (l.text) {
        const px = l.w * W;
        await document.fonts.load(`${px}px "${l.font}"`);
        ctx.font = `${px}px "${l.font}"`;
        ctx.fillStyle = l.color ?? "#000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(l.text, l.x * W, l.y * H);
      }
    }
    ctx.restore();
    // WebP keeps transparency at a fraction of PNG's size; browsers without WebP
    // encoding return PNG instead, which the server also accepts.
    return c.toDataURL("image/webp", 0.92);
  };

  const price = linePrice({
    color,
    size,
    custom: true,
    productId: method === "print" ? `custom-${color}` : `custom-emb-${color}`,
    stitchElements: Math.max(1, layers.length),
  });
  const addToCart = async (buyNow = false) => {
    if (layers.length === 0) {
      toast.error("Add an image or some text first");
      return;
    }
    setBusy(true);
    try {
      const design = await exportDesign();
      add(
        method === "print"
          ? {
              productId: `custom-${color}`,
              name: "Custom Design Tee",
              color,
              size,
              image: design,
              custom: true,
            }
          : {
              productId: `custom-emb-${color}`,
              name: "Custom Embroidered Tee",
              color,
              size,
              image: design,
              custom: true,
              stitchElements: layers.length,
            },
        { openCart: !buyNow },
      );
      if (buyNow) await navigate({ to: "/checkout" });
      else toast.success("Your custom shirt is in the cart!");
    } catch {
      toast.error("Could not prepare your design. Try a different image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="text-3xl font-bold">T-Shirt Studio</h1>
      <div className="mt-2 h-1 w-12 rounded bg-primary" />
      <p className="mt-3 text-sm text-muted-foreground">
        Printed shirts from {inr(CUSTOM_PRICE)}. Embroidery base prices: 1 design element ₹1,599, 2
        elements ₹1,799, 3 or more ₹1,999. Size charges: S +₹0 · M +₹50 · L +₹100 · XL +₹150.
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl bg-secondary p-6" onPointerDown={() => setSel(null)}>
          <div className="mx-auto max-w-lg">
            <TShirt color={color}>
              <div
                ref={areaRef}
                className="absolute inset-0"
                style={{ touchAction: "none", containerType: "inline-size" }}
              >
                {layers.map((l) => {
                  const isSel = l.id === sel;
                  const style: React.CSSProperties = {
                    left: `${l.x * 100}%`,
                    top: `${l.y * 100}%`,
                    transform: "translate(-50%,-50%)",
                  };
                  return (
                    <div
                      key={l.id}
                      onPointerDown={(e) => startDrag(e, l, "move")}
                      className={`absolute cursor-move select-none ${isSel ? "outline-2 outline-primary outline-dashed" : ""}`}
                      style={l.kind === "image" ? { ...style, width: `${l.w * 100}%` } : style}
                    >
                      {l.kind === "image" ? (
                        <img
                          src={l.src}
                          alt="Your artwork"
                          draggable={false}
                          className="block w-full"
                        />
                      ) : (
                        <span
                          className="block whitespace-nowrap leading-none"
                          style={{
                            fontFamily: l.font,
                            color: l.color,
                            fontSize: `${l.w * 100}cqw`,
                          }}
                        >
                          {l.text}
                        </span>
                      )}
                      {isSel && (
                        <span
                          onPointerDown={(e) => startDrag(e, l, "resize")}
                          aria-label="Resize"
                          className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-background bg-primary"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </TShirt>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-sm font-bold">T-Shirt Color</p>
            <div className="mt-2 flex gap-3">
              {CUSTOM_SHIRT_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setColor(c.id)}
                  aria-label={c.label}
                  title={c.label}
                  aria-pressed={color === c.id}
                  className={`h-10 w-10 rounded-full border-2 ${color === c.id ? "ring-3 ring-primary ring-offset-2" : ""}`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Style</p>
            <div className="mt-2 flex gap-2">
              {(["print", "embroidery"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  aria-pressed={method === m}
                  className={`rounded border px-4 py-2 text-sm font-semibold ${method === m ? "border-ink bg-ink text-ink-foreground" : "bg-card"}`}
                >
                  {m === "print"
                    ? `Print · ${inr(CUSTOM_PRICE + sizeSurcharge(size))}`
                    : `Embroidery · ${inr(EMBROIDERY_MIN + sizeSurcharge(size))}–${inr(EMBROIDERY_MAX + sizeSurcharge(size))}`}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Size</p>
            <div className="mt-2 flex gap-2">
              {SIZES.map((s) => (
                <Button
                  key={s}
                  variant="outline"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  title={`${s} · +${inr(sizeSurcharge(s))}`}
                  className={`h-10 w-12 px-0 text-sm font-semibold ${size === s ? "border-ink bg-ink text-ink-foreground" : "bg-card"}`}
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <ImagePlus className="h-4 w-4" /> Upload Image
            </Button>
            <Button variant="outline" onClick={addText}>
              <Type className="h-4 w-4" /> Add Text
            </Button>
          </div>
          {selected && (
            <div className="space-y-3 rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">
                  {selected.kind === "image" ? "Image" : "Text"} settings
                </p>
                <button
                  onClick={() => {
                    setLayers((ls) => ls.filter((l) => l.id !== selected.id));
                    setSel(null);
                  }}
                  className="flex items-center gap-1 text-xs text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              {selected.kind === "text" && (
                <>
                  <Input
                    value={selected.text}
                    maxLength={40}
                    onChange={(e) => update(selected.id, { text: e.target.value })}
                    aria-label="Text"
                  />
                  <div className="flex flex-wrap gap-2">
                    {FONTS.map((f) => (
                      <button
                        key={f}
                        onClick={() => update(selected.id, { font: f })}
                        style={{ fontFamily: f }}
                        className={`rounded border px-3 py-1 text-sm ${selected.font === f ? "border-primary text-primary" : ""}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    Color{" "}
                    <input
                      type="color"
                      value={selected.color}
                      onChange={(e) => update(selected.id, { color: e.target.value })}
                    />
                  </label>
                </>
              )}
              <label className="block text-sm">
                Size
                <input
                  type="range"
                  className="w-full accent-[var(--primary)]"
                  min={selected.kind === "text" ? 4 : 10}
                  max={selected.kind === "text" ? 40 : 150}
                  value={Math.round(selected.w * 100)}
                  onChange={(e) => update(selected.id, { w: Number(e.target.value) / 100 })}
                />
              </label>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-ink p-4 text-ink-foreground">
            <div>
              <p className="text-xs opacity-70">
                {method === "print"
                  ? "Custom Design Tee"
                  : `Custom Embroidered Tee · ${layers.length} element${layers.length === 1 ? "" : "s"}`}{" "}
                · {size}
              </p>
              <p className="text-2xl font-bold">{inr(price)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => void addToCart()}
                disabled={busy}
              >
                Add to Cart
              </Button>
              <Button size="lg" onClick={() => void addToCart(true)} disabled={busy}>
                {busy ? "Preparing..." : "Buy Now"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
