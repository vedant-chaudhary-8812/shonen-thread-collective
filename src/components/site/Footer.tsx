import { Link } from "@tanstack/react-router";
import { Heart, Instagram } from "lucide-react";
import { Logo } from "./Logo";
import { INSTAGRAM, INSTAGRAM_URL } from "@/lib/site";

export function Footer() {
  const links = [
    { label: "Home", to: "/" as const },
    { label: "Shop", to: "/shop" as const },
    { label: "Customize", to: "/customize" as const },
    { label: "About Us", to: "/" as const, hash: "about" },
    { label: "Contact", to: "/" as const, hash: "contact" },
  ];
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <Logo size="sm" />
          <nav className="flex flex-wrap justify-center gap-x-1 text-xs text-ink-foreground/80">
            {links.map((l, i) => (
              <span key={l.label} className="flex items-center">
                {i > 0 && <span className="px-3 text-ink-foreground/30">|</span>}
                <Link
                  to={l.to}
                  {...(l.hash ? { hash: l.hash } : {})}
                  className="hover:text-ink-foreground"
                >
                  {l.label}
                </Link>
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Instagram"
              className="inline-flex items-center gap-2 text-xs"
            >
              <Instagram className="h-5 w-5" /> @{INSTAGRAM}
            </a>
          </div>
        </div>
        <div className="mt-6 flex flex-col items-center gap-2 border-t border-ink-foreground/10 pt-4 text-[11px] text-ink-foreground/70 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} For You. All rights reserved.</span>
          <Link
            to="/admin"
            className="text-ink-foreground/50 underline-offset-2 hover:text-ink-foreground hover:underline"
          >
            Admin login
          </Link>
          <span className="flex items-center gap-1">
            Wear What You Love <Heart className="h-3 w-3 fill-current" />
          </span>
        </div>
      </div>
    </footer>
  );
}
