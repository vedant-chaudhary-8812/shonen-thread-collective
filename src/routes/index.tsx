import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Gift,
  Heart,
  Instagram,
  Phone,
  Palette,
  Pause,
  PencilLine,
  Play,
  Settings,
  ShieldCheck,
  Shirt,
  Smile,
  Truck,
} from "lucide-react";
import heroBg from "@/assets/hero-collage.jpg";
import teeNinja from "@/assets/tee-ninja.jpg";
import teeFighter from "@/assets/tee-fighter.jpg";
import teePirate from "@/assets/tee-pirate.jpg";
import { COLLECTIONS, type Collection } from "@/lib/catalog";
import { EXTRA_DESIGNS } from "@/lib/catalog-designs";
import { Crown } from "@/components/site/Logo";
import { CollectionTShirt } from "@/components/site/CollectionTShirt";
import { GIFT_PRICE, inr } from "@/lib/pricing";
import { INSTAGRAM, INSTAGRAM_URL, PHONES } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "For You – Custom Anime T-Shirts | Your Design, Your Style" },
      {
        name: "description",
        content:
          "For You anime T-shirts from ₹399 and custom prints from ₹599, priced by colour and shirt size. Free shipping above ₹999.",
      },
      { property: "og:title", content: "For You – For Your Satisfaction" },
      {
        property: "og:description",
        content: "Anime shirts, custom prints and embroidery, priced by colour, size and design.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SLIDES = [
  { img: teeNinja, label: "Naruto Collection", slug: "naruto" },
  { img: teeFighter, label: "Dragon Ball Collection", slug: "dragon-ball" },
  { img: teePirate, label: "One Piece Collection", slug: "one-piece" },
];

function Hero() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, [playing]);
  const slide = SLIDES[i] ?? SLIDES[0]!;
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <img
        src={heroBg}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/70 to-ink/40" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 py-12 md:grid-cols-[1fr_1.1fr_auto] md:px-8 md:py-16">
        <div>
          <h1 className="relative inline-block font-script text-6xl leading-none sm:text-7xl lg:text-8xl">
            For You
            <Crown className="absolute -top-8 right-6 h-8 w-12 text-ink-foreground sm:right-10" />
          </h1>
          <p className="mt-4 text-2xl font-medium sm:text-3xl">For Your Satisfaction</p>
          <p className="mt-4 text-sm text-ink-foreground/85 sm:text-base">
            Custom Anime T-Shirts&nbsp; | &nbsp;Your Design&nbsp; | &nbsp;Your Style
          </p>
          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-lg hover:bg-primary/90"
          >
            Shop Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex flex-col items-center">
          <Link
            to="/shop"
            search={{ collection: slide.slug }}
            className="block w-full max-w-md"
            aria-label={slide.label}
          >
            <img
              key={slide.img}
              src={slide.img}
              alt={`${slide.label} T-shirt`}
              className="aspect-square w-full animate-in fade-in rounded-2xl object-cover shadow-2xl duration-700"
            />
          </Link>
          <p className="mt-3 text-sm font-semibold">{slide.label}</p>
          <div className="mt-3 flex items-center gap-3">
            {SLIDES.map((s, n) => (
              <button
                key={s.slug}
                onClick={() => setI(n)}
                aria-label={`Show ${s.label}`}
                className={`h-2.5 w-2.5 rounded-full ${n === i ? "bg-primary" : "bg-ink-foreground/60"}`}
              />
            ))}
            <button
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              className="ml-2 text-ink-foreground/80"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="hidden font-script text-3xl leading-tight md:block">
          <p>
            Your
            <br />
            Anime
          </p>
          <p className="mt-4">
            Your
            <br />
            T-Shirt
          </p>
          <p className="mt-4">
            Your
            <br />
            Story
          </p>
          <div className="mt-3 h-0.5 w-24 -rotate-12 bg-ink-foreground" />
        </div>
      </div>
    </section>
  );
}

function Features() {
  const f = [
    { icon: Truck, t: "Free Shipping", s: "On orders above ₹999" },
    { icon: ShieldCheck, t: "Secure Payments", s: "100% safe & trusted" },
    { icon: PencilLine, t: "Fully Customizable", s: "Your design, our canvas" },
    { icon: Heart, t: "Made with Love", s: "Because you matter" },
  ];
  return (
    <section className="bg-secondary">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 px-4 py-8 md:grid-cols-4 md:px-8">
        {f.map(({ icon: I, t, s }, n) => (
          <div
            key={t}
            className={`flex items-center justify-center gap-3 ${n > 0 ? "md:border-l" : ""}`}
          >
            <I className="h-7 w-7 shrink-0" strokeWidth={1.6} />
            <div>
              <p className="text-sm font-bold">{t}</p>
              <p className="text-xs text-muted-foreground">{s}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Collections() {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setTick((n) => n + 1), 2200);
    return () => clearInterval(t);
  }, [playing]);
  const artFor = (c: Collection, n: number) => {
    const list = [c.image, ...(EXTRA_DESIGNS[c.slug] ?? []).map((d) => d.image)];
    return list[(tick + n) % list.length] ?? c.image;
  };
  const designCount = (c: Collection) => 1 + (EXTRA_DESIGNS[c.slug]?.length ?? 0);
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">Popular Collections</h2>
          <div className="mt-2 h-1 w-12 rounded bg-primary" />
          <p className="mt-3 text-sm text-muted-foreground">Every design in 5 colours</p>
        </div>
        <Link to="/shop" className="flex items-center gap-1 text-sm font-medium">
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {COLLECTIONS.map((c, n) => (
          <Link
            key={c.slug}
            to="/shop"
            search={{ collection: c.slug }}
            className="group relative flex aspect-[3/4] flex-col overflow-hidden rounded-lg bg-secondary shadow-md"
          >
            <div
              key={artFor(c, n)}
              className="relative min-h-0 flex-1 animate-in overflow-hidden fade-in duration-500"
            >
              <CollectionTShirt art={artFor(c, n)} artAlt={`${c.name} chest-print T-shirt`} />
            </div>
            <span className="absolute right-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-semibold text-ink-foreground">
              {designCount(c)} designs
            </span>
            <div className="bg-ink p-3 text-ink-foreground">
              <p className="font-bold">{c.name}</p>
              <p className="mt-1 flex items-center gap-1 text-xs">
                Shop Now <ArrowRight className="h-3 w-3" />
              </p>
            </div>
          </Link>
        ))}
        <Link
          to="/customize"
          className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-lg bg-ink p-3 text-ink-foreground shadow-md"
        >
          <div className="grid flex-1 place-items-center">
            <div className="relative">
              <Shirt
                className="h-24 w-24 fill-ink-foreground text-ink-foreground"
                strokeWidth={1}
              />
              <PencilLine className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/3 text-ink" />
            </div>
          </div>
          <div>
            <p className="font-bold">Custom Design</p>
            <p className="mt-1 flex items-center gap-1 text-xs">
              Shop Now <ArrowRight className="h-3 w-3" />
            </p>
          </div>
        </Link>
      </div>
    </section>
  );
}

function Offer() {
  return (
    <section className="mx-auto max-w-7xl px-4 md:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-ink p-8 text-ink-foreground md:p-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[auto_1fr_auto]">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-primary">
            <Gift className="h-10 w-10" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-crown">
              Extraordinary Offer
            </p>
            <h2 className="mt-2 text-2xl font-black md:text-4xl">
              Pay just {inr(GIFT_PRICE)} extra & get a Surprise Gift!
            </h2>
            <p className="mt-2 text-sm text-ink-foreground/80">
              Tick "Add a Surprise Gift" in your cart and the For You team packs something special
              with your order.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold hover:bg-primary/90"
          >
            Grab the Offer <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function About() {
  const founders = [
    { name: "Vedant Chaudhari", role: "Founder (Equal Partners)" },
    { name: "Taksh Patel", role: "Founder (Equal Partners)" },
    { name: "Tirth Ghelani", role: "Founder (Equal Partners)" },
  ];
  return (
    <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 md:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">About Us</h2>
          <div className="mt-2 h-1 w-12 rounded bg-primary" />
          <p className="mt-6 leading-relaxed text-muted-foreground">
            For You was founded by Vedant Chaudhari, Taksh Patel and Tirth Ghelani — three friends
            and equal partners who grew up on anime and could never find tees that felt truly
            theirs. So we built a place where your favourite characters — or your own artwork —
            become a shirt you're proud to wear. Every order is printed with care, because
            everything we make is For You.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {founders.map((f) => (
            <div key={f.name} className="rounded-xl border bg-card p-5 text-center shadow-sm">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink font-script text-xl text-ink-foreground">
                {f.name[0]}
              </div>
              <p className="mt-3 text-sm font-bold">{f.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{f.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="scroll-mt-20 bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-14 text-center md:px-8">
        <h2 className="text-2xl font-bold md:text-3xl">Contact Us</h2>
        <div className="mx-auto mt-2 h-1 w-12 rounded bg-primary" />
        <p className="mt-4 text-muted-foreground">
          Questions, bulk orders or order updates? Call or DM us.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {PHONES.map((p) => (
            <a
              key={p.tel}
              href={`tel:${p.tel}`}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
            >
              <Phone className="h-5 w-5" /> {p.name}: {p.display}
            </a>
          ))}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-ink-foreground"
          >
            <Instagram className="h-5 w-5" /> @{INSTAGRAM}
          </a>
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  const w = [
    { icon: Shirt, t: "Premium Quality", s: "Soft, breathable & long-lasting fabric." },
    { icon: Palette, t: "Endless Designs", s: "From anime to your own ideas." },
    { icon: Settings, t: "Easy Customization", s: "Just upload, design & wear." },
    { icon: Smile, t: "Your Satisfaction", s: "Our priority, always." },
  ];
  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <h2 className="text-center text-2xl font-bold md:text-3xl">Why Choose For You?</h2>
        <div className="mx-auto mt-2 h-1 w-12 rounded bg-primary" />
        <div className="mt-10 grid grid-cols-2 gap-y-8 md:grid-cols-4">
          {w.map(({ icon: I, t, s }, n) => (
            <div key={t} className={`px-4 text-center ${n > 0 ? "md:border-l" : ""}`}>
              <I className="mx-auto h-10 w-10" strokeWidth={1.5} />
              <p className="mt-3 font-bold">{t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Index() {
  return (
    <>
      <Hero />
      <Features />
      <Collections />
      <Offer />
      <About />
      <WhyUs />
      <Contact />
    </>
  );
}
