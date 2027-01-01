"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Figtree, Fraunces } from "next/font/google";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  PawPrint,
  Search,
  X,
  Sparkles,
  Heart,
} from "lucide-react";
import products from "../data/products.json";

const body = Figtree({ subsets: ["latin"], display: "swap" });
const display = Fraunces({ subsets: ["latin"], display: "swap" });

const WHATSAPP = "923014288772";
const PER_PAGE = 24;
const ALL = "All products";

const categories = Object.values(
  products.reduce((list, p) => {
    list[p.category] ??= { name: p.category, count: 0, image: p.image };
    list[p.category].count += 1;
    return list;
  }, {})
).sort((a, b) => b.count - a.count);

const ALIAS = { accessories: "Toys & Accessories", birds: "Birds" };

const categoryFromUrl = () => {
  if (typeof window === "undefined") return ALL;
  const wanted = new URLSearchParams(window.location.search).get("category");
  const name = ALIAS[wanted] ?? wanted;
  return categories.some((c) => c.name === name) ? name : ALL;
};

const rupees = (n) => `Rs ${Number(n || 0).toLocaleString("en-PK")}`;
const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

const order = (p, option) =>
  wa(
    [
      "Hello PetsFriendly! I want to order:",
      p.name,
      option && `${p.optionName}: ${option.name}`,
      !option && p.size && `Size: ${p.size}`,
      `Price: ${!option && p.priceFrom ? "From " : ""}${rupees(option?.price ?? p.price)}`,
    ]
      .filter(Boolean)
      .join("\n")
  );

const loaderFor = (src) => {
  const param = src.includes("cdn.shopify.com")
    ? "width"
    : src.includes("images.pexels.com")
    ? "w"
    : null;
  if (!param) return undefined;
  return ({ src: url, width }) => {
    const u = new URL(url);
    u.searchParams.set(param, width);
    return u.href;
  };
};

const Photo = ({ src, alt, ...props }) => (
  <Image src={src} alt={alt} loader={loaderFor(src)} fill {...props} />
);

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D00] focus-visible:ring-offset-2 focus-visible:ring-offset-white";
const ROUND = `grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[#10355C]/15 bg-white/80 backdrop-blur transition-all hover:border-[#10355C] hover:bg-[#10355C] hover:text-white ${FOCUS}`;
const PILL = `inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold tracking-wide transition-all duration-300 ${FOCUS}`;
const WRAP = "mx-auto max-w-7xl px-5 sm:px-8 lg:px-10";

// motion: cards rise when they come on screen, an orange circle opens on hover
const MOTION = `
.pf-card{opacity:0;transform:translateY(44px) scale(.96)}
.pf-card.in{opacity:1;transform:none;transition:opacity .7s ease var(--wait),transform .8s cubic-bezier(.2,.9,.25,1.1) var(--wait)}
.pf-dark{clip-path:circle(0% at calc(100% - 2rem) calc(100% - 2rem));transition:clip-path .6s cubic-bezier(.6,0,.2,1)}
.pf-view{opacity:0;transform:translateY(18px);transition:opacity .3s ease,transform .45s cubic-bezier(.2,1.3,.4,1)}
@media (hover:hover){
  .pf-photo:hover .pf-dark{clip-path:circle(150% at calc(100% - 2rem) calc(100% - 2rem))}
  .pf-photo:hover .pf-view{opacity:1;transform:none;transition-delay:.18s}
}
.pf-photo:focus-visible .pf-dark{clip-path:circle(150% at calc(100% - 2rem) calc(100% - 2rem))}
.pf-photo:focus-visible .pf-view{opacity:1;transform:none}
.pf-dialog[open]{animation:pf-fade .3s ease}
.pf-dialog[open]>div{animation:pf-pop .45s cubic-bezier(.2,1.15,.35,1)}
@keyframes pf-fade{from{opacity:0}}
@keyframes pf-pop{from{opacity:0;transform:translateY(36px) scale(.94)}}
@media (prefers-reduced-motion:reduce){
  .pf-card{opacity:1;transform:none}
  .pf-card.in,.pf-dark,.pf-view{transition:none}
  .pf-dialog[open],.pf-dialog[open]>div{animation:none}
}
`;

function CategoryDoor({ name, count, image, active, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`group relative flex w-[7.5rem] shrink-0 cursor-pointer snap-start flex-col items-stretch justify-start text-center sm:w-36 ${FOCUS}`}
    >
      <span
        className={`relative block overflow-hidden rounded-[2rem] border-2 p-1.5 transition-all duration-500 ${
          active
            ? "border-[#FF6D00] bg-[#FF6D00]/10 shadow-[0_12px_40px_-12px_rgba(255,109,0,0.45)]"
            : "border-transparent bg-white/60 group-hover:border-[#10355C]/20 group-hover:bg-white group-hover:shadow-[0_16px_40px_-16px_rgba(16,53,92,0.25)]"
        }`}
      >
        <span className="relative block aspect-[3/4] overflow-hidden rounded-[1.6rem] bg-white">
          {image ? (
            <Photo
              src={image}
              alt=""
              sizes="160px"
              className="object-contain p-3 transition-transform duration-700 group-hover:scale-110 motion-reduce:transform-none"
            />
          ) : (
            <span className="grid h-full place-items-center bg-gradient-to-br from-[#10355C] to-[#1a4a7a] text-white">
              <PawPrint className="size-9" strokeWidth={1.25} />
            </span>
          )}
        </span>
      </span>
      <span
        className={`${display.className} mt-3.5 block text-[0.95rem] leading-tight tracking-tight sm:text-base ${
          active ? "text-[#B84A00]" : "text-[#10355C]"
        }`}
      >
        {name}
      </span>
      <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-[#52637A]">
        {count} items
      </span>
    </button>
  );
}

function ProductCard({ product: p, index, onOpen }) {
  const cardRef = useRef(null);
  const [inView, setInView] = useState(false);

  // play the entrance once, when the card is first seen
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        watch.disconnect();
      },
      { threshold: 0.1 }
    );
    watch.observe(cardRef.current);
    return () => watch.disconnect();
  }, []);

  const second = p.images?.[1];
  const note = p.options
    ? `${p.options.length} ${p.optionName.toLowerCase()}s`
    : p.size;

  return (
    <li
      ref={cardRef}
      style={{ "--wait": `${(index % 4) * 90}ms` }}
      className={`pf-card group flex flex-col ${inView ? "in" : ""}`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${p.name}`}
        className={`pf-photo relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[1.75rem] bg-white transition-all duration-500 group-hover:shadow-[0_24px_50px_-20px_rgba(16,53,92,0.2)] sm:rounded-[2.25rem] ${FOCUS}`}
      >
        <Photo
          src={p.image}
          alt={p.name}
          sizes="(max-width:767px) 50vw, 300px"
          className={`object-contain p-5 mix-blend-multiply transition duration-700 motion-reduce:transition-none sm:p-7 ${
            second ? "group-hover:opacity-0" : "group-hover:scale-[1.06]"
          }`}
        />
        {second && (
          <Photo
            src={second}
            alt=""
            sizes="(max-width:767px) 50vw, 300px"
            className="object-contain p-5 opacity-0 mix-blend-multiply transition duration-700 group-hover:opacity-100 sm:p-7"
          />
        )}
        {/* orange effect on hover */}
        <span aria-hidden="true" className="pf-dark absolute inset-0 grid place-items-center bg-[#FF6D00]/75">
          <span className="pf-view flex items-center gap-2 rounded-full bg-[#0B1F35] px-5 py-2.5 text-sm font-semibold text-white">
            View product <ArrowUpRight className="size-4" />
          </span>
        </span>
      </button>

      <div className="mt-4 flex flex-1 flex-col px-0.5">
        <h3
          title={p.name}
          className="line-clamp-2 text-[0.9rem] font-medium leading-snug tracking-tight text-[#10355C] sm:text-[0.95rem]"
        >
          {p.name}
        </h3>
        {note && (
          <p className="mt-1 text-[11px] font-medium tracking-wide text-[#52637A]">
            {note}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className={`${display.className} text-lg tracking-tight text-[#10355C] sm:text-xl`}>
            {p.priceFrom && (
              <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-[#52637A]">
                From
              </span>
            )}
            {rupees(p.price)}
          </p>
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Order ${p.name}`}
            className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-[#10355C] text-white transition-all duration-300 hover:scale-105 hover:bg-[#FF6D00] ${FOCUS}`}
          >
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </div>
    </li>
  );
}

function ProductDialog({ product: p, onClose }) {
  const ref = useRef(null);
  const [option, setOption] = useState(p.options?.[0] ?? null);
  const pictures = p.images ?? [p.image];
  const [main, setMain] = useState(pictures[0]);
  const close = () => ref.current?.close();

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="product-name"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="pf-dialog fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-center justify-center border-0 bg-[#0B1F35]/70 p-3 text-[#10355C] backdrop-blur-md sm:p-6"
    >
      <div className="relative grid max-h-[min(92dvh,880px)] w-full max-w-5xl grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[2rem] bg-white shadow-2xl md:grid-cols-2 md:grid-rows-[minmax(0,1fr)]">
        <div className="relative bg-[#F4F7FB] p-5 pt-14 md:p-8 md:pt-10">
          <div className="relative h-[min(32dvh,380px)] md:h-[min(520px,68dvh)]">
            <Photo
              src={main}
              alt={p.name}
              sizes="(max-width:767px) 100vw, 500px"
              className="object-contain mix-blend-multiply"
            />
          </div>
          {pictures.length > 1 && (
            <div className="mt-5 flex gap-2.5 overflow-x-auto pb-1">
              {pictures.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setMain(src)}
                  aria-label={`Show picture ${i + 1}`}
                  aria-pressed={src === main}
                  className={`relative size-[4.25rem] shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 bg-white transition-all ${FOCUS} ${
                    src === main
                      ? "border-[#FF6D00] shadow-md"
                      : "border-transparent hover:border-[#10355C]/25"
                  }`}
                >
                  <Photo src={src} alt="" sizes="68px" className="object-contain p-1.5" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col overflow-y-auto p-6 md:p-10 md:pt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#52637A]">
            {p.category}
          </p>
          <h2
            id="product-name"
            className={`${display.className} mt-2 text-2xl leading-tight tracking-tight md:text-[1.85rem]`}
          >
            {p.name}
          </h2>

          <p
            aria-live="polite"
            className={`${display.className} mt-5 text-3xl tracking-tight md:text-4xl`}
          >
            {!option && p.priceFrom && (
              <span className="mr-2 text-base font-medium text-[#52637A]">
                From
              </span>
            )}
            {rupees(option?.price ?? p.price)}
          </p>

          {p.options && (
            <fieldset className="mt-7">
              <legend className="text-sm font-semibold tracking-wide">
                {p.optionName}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.options.map((o) => (
                  <button
                    key={o.name}
                    type="button"
                    aria-pressed={o === option}
                    onClick={() => setOption(o)}
                    className={`min-h-11 cursor-pointer rounded-full border px-5 text-sm font-semibold transition-all ${FOCUS} ${
                      o === option
                        ? "border-[#10355C] bg-[#10355C] text-white shadow-sm"
                        : "border-[#10355C]/15 hover:border-[#10355C]/40"
                    }`}
                  >
                    {o.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {!p.options && p.size && (
            <p className="mt-5 text-sm">
              <span className="font-semibold">Size:</span> {p.size}
            </p>
          )}

          {!p.options && p.priceFrom && (
            <p className="mt-4 text-sm leading-relaxed text-[#52637A]">
              Price varies by size or type. Message us on WhatsApp for the exact amount.
            </p>
          )}

          {p.description && (
            <p className="mt-5 text-[0.95rem] leading-relaxed text-[#5A6B7E]">
              {p.description}
            </p>
          )}

          <a
            href={order(p, option)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${PILL} mt-8 w-full shrink-0 bg-[#FF6D00] text-[#0B1F35] shadow-[0_12px_30px_-10px_rgba(255,109,0,0.55)] hover:bg-[#10355C] hover:text-white hover:shadow-[0_12px_30px_-10px_rgba(16,53,92,0.4)] sm:w-auto`}
          >
            <MessageCircle className="size-4.5" />
            Order on WhatsApp
          </a>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className={`${ROUND} absolute right-3 top-3 z-10 bg-white shadow-md`}
        >
          <X className="size-4.5" />
        </button>
      </div>
    </dialog>
  );
}

export default function Shop() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [sortBy, setSortBy] = useState("featured");
  const [limit, setLimit] = useState(PER_PAGE);
  const [open, setOpen] = useState(null);
  const railRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    setCategory(categoryFromUrl());
  }, []);

  const found = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const list = products.filter((p) => {
      const text = `${p.name} ${p.category}`.toLowerCase();
      return (
        (category === ALL || p.category === category) &&
        words.every((w) => text.includes(w))
      );
    });
    if (sortBy === "low-high") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "high-low") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured));
    return list;
  }, [search, category, sortBy]);

  const pick = (name) => {
    setCategory(name);
    setLimit(PER_PAGE);
    window.history.replaceState(
      null,
      "",
      name === ALL ? "/shop" : `/shop?category=${encodeURIComponent(name)}`
    );
  };

  const slide = (d) =>
    railRef.current?.scrollBy({
      left: d * railRef.current.clientWidth * 0.75,
      behavior: "smooth",
    });

  return (
    <div className={`${body.className} min-h-screen bg-[#E6ECF3] pb-24 text-[#10355C]`}>
      <style>{MOTION}</style>
      <section className="relative overflow-hidden bg-[#0B1F35] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,109,0,0.12)_0%,_transparent_55%)]" />
        <div className="pointer-events-none absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-[#FF6D00]/10 blur-3xl" />

        <div className={`${WRAP} relative grid items-end gap-12 pt-16 md:grid-cols-[1.15fr_1fr] md:gap-16 md:pt-24 lg:pt-28`}>
          <div className="md:self-center md:pb-24">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
              <Sparkles className="size-3.5 text-[#FF6D00]" />
              Premium pet care · Lahore
            </div>

            <h1
              className={`${display.className} text-balance text-[2.75rem] font-light leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.5rem]`}
            >
              Everything your pet{" "}
              <span className="text-[#FF6D00]">deserves</span>
            </h1>

            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-white/65">
              {products.length}+ carefully chosen products for cats, dogs and birds.
              Find what you need, then order in one tap on WhatsApp.
            </p>

            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                listRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
              className="mt-9 flex h-14 max-w-md items-center rounded-full border border-white/10 bg-white/95 pl-5 pr-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.4)] transition focus-within:ring-4 focus-within:ring-[#FF6D00]/40"
            >
              <label htmlFor="shop-search" className="sr-only">
                Search products
              </label>
              <Search className="mr-2.5 size-4.5 shrink-0 text-[#52637A]" />
              <input
                id="shop-search"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setLimit(PER_PAGE);
                }}
                placeholder="Search food, litter, toys…"
                className="h-full w-full min-w-0 bg-transparent text-[0.95rem] text-[#10355C] outline-none placeholder:text-[#9AA8B8]"
              />
              <button
                type="submit"
                aria-label="Show results"
                className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#FF6D00] text-[#0B1F35] transition hover:bg-[#10355C] hover:text-white ${FOCUS}`}
              >
                <ArrowRight className="size-4.5" />
              </button>
            </form>
          </div>

          <div className="relative mx-auto w-full max-w-[400px]">
            <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-br from-[#FF6D00]/20 to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-t-[3.5rem] rounded-b-3xl border border-white/10 bg-white/5 p-3 pb-0 shadow-2xl">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[3rem] rounded-b-2xl">
                <Image
                  src="/imgs/cat_and_dog.jpg"
                  alt="Cat and dog together"
                  fill
                  priority
                  sizes="(max-width:767px) 90vw, 400px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="categories" className="pt-16 sm:pt-20">
        <div className={`${WRAP} flex items-end justify-between gap-4`}>
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#52637A]">
              Browse
            </p>
            <h2
              id="categories"
              className={`${display.className} text-3xl font-light tracking-tight sm:text-4xl`}
            >
              Choose a category
            </h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous categories"
              onClick={() => slide(-1)}
              className={ROUND}
            >
              <ArrowLeft className="size-4.5" />
            </button>
            <button
              type="button"
              aria-label="More categories"
              onClick={() => slide(1)}
              className={ROUND}
            >
              <ArrowRight className="size-4.5" />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className={`${WRAP} mt-8 flex snap-x scroll-px-5 gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:scroll-px-8 sm:gap-5`}
        >
          <CategoryDoor
            name={ALL}
            count={products.length}
            active={category === ALL}
            onClick={() => pick(ALL)}
          />
          {categories.map((c) => (
            <CategoryDoor
              key={c.name}
              {...c}
              active={category === c.name}
              onClick={() => pick(c.name)}
            />
          ))}
        </div>
      </section>

      <section
        ref={listRef}
        id="products"
        aria-labelledby="product-list"
        className={`${WRAP} scroll-mt-24 pt-16 sm:pt-20`}
      >
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#10355C]/8 pb-6">
          <div>
            <h2
              id="product-list"
              className={`${display.className} text-2xl font-light tracking-tight sm:text-3xl`}
            >
              {category}
            </h2>
            <p
              aria-live="polite"
              className="mt-1.5 text-sm text-[#52637A]"
            >
              {found.length} {found.length === 1 ? "product" : "products"}
              {search && ` for “${search}”`}
            </p>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#5A6B7E]">
            Sort by
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`h-10 cursor-pointer rounded-full border border-[#10355C]/12 bg-white px-4 text-sm font-medium text-[#10355C] transition hover:border-[#10355C]/25 ${FOCUS}`}
            >
              <option value="featured">Featured first</option>
              <option value="low-high">Price: low to high</option>
              <option value="high-low">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>

        {found.length > 0 ? (
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {found.slice(0, limit).map((p, index) => (
              <ProductCard
                key={p.id}
                product={p}
                index={index}
                onOpen={() => setOpen(p)}
              />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center py-24 text-center">
            <div className="mb-5 grid size-16 place-items-center rounded-full bg-[#F4F7FB]">
              <PawPrint className="size-7 text-[#52637A]" strokeWidth={1.5} />
            </div>
            <p className={`${display.className} text-2xl tracking-tight`}>
              No products found
            </p>
            <p className="mt-2 max-w-xs text-sm text-[#52637A]">
              Try a shorter word or browse all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                pick(ALL);
              }}
              className={`${PILL} mt-7 bg-[#10355C] text-white hover:bg-[#FF6D00]`}
            >
              Show all products
            </button>
          </div>
        )}

        {found.length > limit && (
          <div className="mt-16 text-center">
            <button
              type="button"
              onClick={() => setLimit(limit + PER_PAGE)}
              className={`${PILL} cursor-pointer border border-[#10355C]/20 bg-white hover:border-[#10355C] hover:bg-[#10355C] hover:text-white`}
            >
              Show more products
            </button>
            <p className="mt-3.5 text-xs font-medium tracking-wide text-[#52637A]">
              Showing {Math.min(limit, found.length)} of {found.length}
            </p>
          </div>
        )}
      </section>

      <section className="mx-5 mt-20 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#FF6D00] to-[#FF8A33] px-6 py-14 text-center text-[#0B1F35] sm:mx-8 sm:rounded-[3rem] sm:py-20 lg:mx-auto lg:max-w-5xl">
        <div className="mx-auto max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-black/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <Heart className="size-3.5" />
            Need a hand?
          </div>
          <h2
            className={`${display.className} text-balance text-3xl font-light tracking-tight sm:text-5xl`}
          >
            Not sure what your pet needs?
          </h2>
          <p className="mx-auto mt-4 max-w-sm text-[1.05rem] leading-relaxed text-[#0B1F35]/75">
            Tell us about your pet or book a visit with our vet. We’re happy to help.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={wa(
                "Hello PetsFriendly! I need help choosing a product.\nMy pet:\nAge:"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={`${PILL} bg-[#0B1F35] text-white shadow-lg hover:bg-white hover:text-[#0B1F35]`}
            >
              <MessageCircle className="size-4.5" />
              Ask on WhatsApp
            </a>
            <Link
              href="/booking"
              className={`${PILL} border border-[#0B1F35]/25 bg-transparent hover:bg-white/90`}
            >
              Book a vet
            </Link>
          </div>
        </div>
      </section>

      {open && (
        <ProductDialog
          key={open.id}
          product={open}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}