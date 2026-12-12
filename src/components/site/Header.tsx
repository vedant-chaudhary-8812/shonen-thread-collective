import { Link, useNavigate } from "@tanstack/react-router";
import { Lock, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart";

const NAV = [
  { label: "Home", to: "/" as const },
  { label: "Shop", to: "/shop" as const },
  { label: "Customize", to: "/customize" as const },
  { label: "About Us", to: "/" as const, hash: "about" },
  { label: "Contact", to: "/" as const, hash: "contact" },
];

export function Header() {
  const { items, setOpen } = useCart();
  const count = items.reduce((n, i) => n + i.qty, 0);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setMenu(false);
    navigate({ to: "/shop", search: { q: q.trim() || undefined, collection: undefined } });
  };
  const searchBox = (
    <form
      onSubmit={submit}
      role="search"
      className="flex items-center gap-2 rounded-full bg-ink-soft px-4 py-2"
    >
      <Search className="h-4 w-4 shrink-0 text-ink-foreground/60" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for your favourite design..."
        aria-label="Search designs"
        className="w-full min-w-0 bg-transparent text-xs text-ink-foreground placeholder:text-ink-foreground/50 outline-hidden"
      />
    </form>
  );
  return (
    <header className="sticky top-0 z-40 bg-ink text-ink-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-8">
        <button
          className="lg:hidden"
          onClick={() => setMenu(!menu)}
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="mobile-menu"
        >
          {menu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        <Logo />
        <nav className="ml-auto hidden items-center gap-9 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.label}
              to={n.to}
              {...(n.hash ? { hash: n.hash } : {})}
              activeOptions={{ exact: true, includeHash: true }}
              className="relative py-2 text-sm font-semibold text-ink-foreground/90 hover:text-ink-foreground data-[status=active]:after:absolute data-[status=active]:after:-bottom-1 data-[status=active]:after:left-0 data-[status=active]:after:h-0.5 data-[status=active]:after:w-full data-[status=active]:after:bg-primary"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden w-60 md:block lg:ml-6">{searchBox}</div>
        <div className="ml-auto flex items-center gap-4 md:ml-0">
          <button
            onClick={() => setOpen(true)}
            className="relative"
            aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
      {menu && (
        <div
          id="mobile-menu"
          className="space-y-3 border-t border-ink-foreground/10 px-4 pb-4 pt-3 lg:hidden"
        >
          <div className="md:hidden">{searchBox}</div>
          {NAV.map((n) => (
            <Link
              key={n.label}
              to={n.to}
              {...(n.hash ? { hash: n.hash } : {})}
              onClick={() => setMenu(false)}
              className="block py-1 text-sm font-semibold"
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/admin"
            onClick={() => setMenu(false)}
            className="flex items-center gap-2 border-t border-ink-foreground/10 pt-3 text-sm font-semibold text-ink-foreground/80"
          >
            <Lock className="h-4 w-4" /> Admin Login
          </Link>
        </div>
      )}
    </header>
  );
}
