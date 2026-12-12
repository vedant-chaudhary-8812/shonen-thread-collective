import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { COLLECTIONS, ALL_PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";

type ShopSearch = { q?: string | undefined; collection?: string | undefined };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): ShopSearch => ({
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    collection: typeof s["collection"] === "string" ? s["collection"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop Anime T-Shirts – For You" },
      {
        name: "description",
        content: "Shop For You anime T-shirts from ₹399, priced by colour, shirt size and design.",
      },
      { property: "og:title", content: "Shop Anime T-Shirts – For You" },
      {
        property: "og:description",
        content: "Anime prints and embroidered shirts, priced by colour, size and design.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});

const PAGE_SIZE = 24;

function Shop() {
  const { q, collection } = Route.useSearch();
  const term = (q ?? "").toLowerCase();
  const list = ALL_PRODUCTS.filter(
    (p) =>
      (!collection || p.collection === collection) &&
      (!term || `${p.name} ${p.collection}`.toLowerCase().includes(term)),
  );
  const active = COLLECTIONS.find((c) => c.slug === collection);
  const chip = "rounded-full border px-4 py-1.5 text-xs font-semibold";
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="text-3xl font-bold">
        {collection === "embroidery"
          ? "Embroidered T-Shirts"
          : active
            ? `${active.name} Collection`
            : q
              ? `Results for "${q}"`
              : "All T-Shirts"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Size charges: S +₹0 · M +₹50 · L +₹100 · XL +₹150
        {collection === "embroidery" ? ". Design base prices ₹1,599–₹1,999." : "."}
      </p>
      <div className="mt-2 h-1 w-12 rounded bg-primary" />
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          to="/shop"
          className={`${chip} ${!collection ? "border-ink bg-ink text-ink-foreground" : "bg-card"}`}
        >
          All
        </Link>
        {COLLECTIONS.map((c) => (
          <Link
            key={c.slug}
            to="/shop"
            search={{ collection: c.slug }}
            className={`${chip} ${collection === c.slug ? "border-ink bg-ink text-ink-foreground" : "bg-card"}`}
          >
            {c.name}
          </Link>
        ))}
        <Link
          to="/shop"
          search={{ collection: "embroidery" }}
          className={`${chip} ${collection === "embroidery" ? "border-ink bg-ink text-ink-foreground" : "bg-card"}`}
        >
          Embroidery
        </Link>
        <Link to="/customize" className={`${chip} border-primary text-primary`}>
          Custom Design
        </Link>
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        {list.length} options{active ? ` · ${list.length / 5} designs in 5 colours` : ""}
      </p>
      {list.length === 0 ? (
        <p className="mt-12 text-muted-foreground">
          No designs found. Try another search or{" "}
          <Link to="/customize" className="text-primary underline">
            create your own
          </Link>
          .
        </p>
      ) : (
        <ProductGrid key={`${collection ?? ""}|${term}`} list={list} />
      )}
    </div>
  );
}

function ProductGrid({ list }: { list: typeof ALL_PRODUCTS }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.slice(0, shown).map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
      {shown < list.length && (
        <div className="mt-8 flex justify-center">
          <Button variant="outline" size="lg" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            Show more ({list.length - shown} left)
          </Button>
        </div>
      )}
    </>
  );
}
