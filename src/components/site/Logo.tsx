import { Link } from "@tanstack/react-router";

export function Crown({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 44"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinejoin="round"
    >
      <path d="M6 36 L4 8 L20 22 L32 4 L44 22 L60 8 L58 36 Z" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "sm" }) {
  return (
    <Link
      to="/"
      className="inline-flex flex-col leading-none text-ink-foreground"
      aria-label="For You home"
    >
      <span className={`relative font-script ${size === "md" ? "text-3xl" : "text-2xl"}`}>
        For You
        <Crown className="absolute -top-1.5 right-5 h-3 w-4.5 text-crown" />
      </span>
      <span className="mt-0.5 text-[10px] font-medium tracking-wide">For Your Satisfaction</span>
    </Link>
  );
}
