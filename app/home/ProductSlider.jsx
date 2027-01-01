"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle, Pause, Play, ShoppingBag, X } from "lucide-react";
import products from "../data/sliderproducts.json";

const WHATSAPP = "923014288772"; // country code + number, no +
const SPEED = 180; // pixels per second: 120 is slower, 260 is faster

const rupees = (n) => `Rs ${Number(n || 0).toLocaleString("en-PK")}`;
const wa = (lines) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`;

// Shopify and Pexels resize their own pictures
const loaderFor = (src) => {
  const param = src.includes("cdn.shopify.com") ? "width" : src.includes("images.pexels.com") ? "w" : null;
  if (!param) return undefined;
  return ({ src: url, width }) => {
    const u = new URL(url);
    u.searchParams.set(param, width);
    return u.href;
  };
};
const Photo = ({ src, alt, ...props }) => <Image src={src} alt={alt} loader={loaderFor(src)} fill {...props} />;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#033C72] focus-visible:ring-offset-2";
const ROUND = `grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#033C72] text-white transition-colors hover:bg-[#E28220] hover:text-[#06284c] ${FOCUS}`;

function Popup({ product: p, onClose }) {
  const ref = useRef(null);
  const [option, setOption] = useState(() => (p.options ? p.options.reduce((low, o) => (o.price < low.price ? o : low)) : null)); // cheapest first
  const pictures = (p.images ?? [p.image]).slice(0, 2);
  const close = () => ref.current?.close();
  const price = `${!option && p.priceFrom ? "From " : ""}${rupees(option?.price ?? p.price)}`;
  const details = [p.name, option ? `${p.optionName}: ${option.name}` : p.size && `Size: ${p.size}`];

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="slider-product"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="ps-popup fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-center justify-center border-0 bg-[#06284c]/75 p-4 text-[#033C72]"
    >
      <div className="relative max-h-full w-full max-w-3xl overflow-y-auto rounded-3xl bg-white sm:grid sm:grid-cols-2">
        <div className={`grid gap-2 p-4 sm:p-6 ${pictures.length === 2 ? "grid-cols-2 sm:grid-cols-1" : ""}`}>
          {pictures.map((src, i) => (
            <div key={src} className={`relative h-[24dvh] ${pictures.length === 2 ? "sm:h-52" : "sm:h-96"}`}>
              <Photo src={src} alt={`${p.name}, picture ${i + 1}`} sizes="(max-width:639px) 90vw, 360px" className="object-contain" />
            </div>
          ))}
        </div>

        <div className="flex flex-col p-5 pt-1 sm:p-8 sm:pt-20">
          <p className="text-sm font-semibold text-[#A8560B]">{p.category}</p>
          <h3 id="slider-product" className="mt-1 text-xl font-bold leading-snug sm:text-2xl">{p.name}</h3>
          <p aria-live="polite" className="mt-3 text-3xl font-extrabold">{price}</p>

          {p.options && (
            <fieldset className="mt-5">
              <legend className="font-semibold">{p.optionName}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.options.map((o) => (
                  <button key={o.name} type="button" aria-pressed={o === option} onClick={() => setOption(o)} className={`min-h-11 cursor-pointer rounded-full border-2 px-4 text-sm font-bold ${FOCUS} ${o === option ? "border-[#033C72] bg-[#033C72] text-white" : "border-[#D9E2EC] hover:border-[#033C72]"}`}>
                    {o.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {!p.options && p.size && <p className="mt-4"><b>Size:</b> {p.size}</p>}
          {!p.options && p.priceFrom && <p className="mt-4 text-sm text-[#52637A]">The price depends on the size. Contact us for the exact price.</p>}

          <div className="mt-auto grid gap-2.5 pt-6">
            <a href={wa(["Hello PetsFriendly! I want to buy:", ...details, `Price: ${price}`])} target="_blank" rel="noopener noreferrer" className={`flex h-13 items-center justify-center gap-2 rounded-full bg-[#E28220] font-bold text-[#06284c] transition-colors hover:bg-[#033C72] hover:text-white ${FOCUS}`}>
              <ShoppingBag size={19} /> Buy now
            </a>
            <a href={wa(["Hello PetsFriendly! I have a question about:", ...details])} target="_blank" rel="noopener noreferrer" className={`flex h-13 items-center justify-center gap-2 rounded-full border-2 border-[#033C72] font-bold transition-colors hover:bg-[#033C72] hover:text-white ${FOCUS}`}>
              <MessageCircle size={19} /> Contact us
            </a>
          </div>
        </div>

        <button type="button" onClick={close} aria-label="Close" className={`${ROUND} absolute right-3 top-3`}>
          <X size={20} />
        </button>
      </div>
    </dialog>
  );
}

export default function ProductSlider() {
  const rootRef = useRef(null);
  const railRef = useRef(null);
  const [open, setOpen] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // mouse or finger is on the slider
  const [seen, setSeen] = useState(false);

  const timer = useRef(null);

  const pause = () => {
    clearTimeout(timer.current);
    setHold(true);
  };
  const resume = (after = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHold(false), after);
  };

  // arrows: go exactly one product, then let the slider run again
  const step = (direction) => {
    const rail = railRef.current;
    const half = rail.scrollWidth / 2;
    const card = rail.firstElementChild.getBoundingClientRect().width;
    pause();
    if (direction > 0 && rail.scrollLeft >= half) rail.scrollLeft -= half;
    if (direction < 0 && rail.scrollLeft < card) rail.scrollLeft += half;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: (Math.round(rail.scrollLeft / card) + direction) * card, behavior: calm ? "instant" : "smooth" });
    resume(2000);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.3 });
    watch.observe(rootRef.current);
    return () => {
      watch.disconnect();
      clearTimeout(timer.current);
    };
  }, []);

  // runs all the time; the list is drawn twice, so it never reaches an end
  useEffect(() => {
    if (!playing || hold || open || !seen) return;
    const rail = railRef.current;
    let position = rail.scrollLeft;
    let last = performance.now();
    let frame = requestAnimationFrame(function run(now) {
      position += (SPEED * Math.min(Math.max(now - last, 0), 50)) / 1000;
      last = now;
      const half = rail.scrollWidth / 2;
      if (position >= half) position -= half;
      rail.scrollLeft = position;
      frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, hold, open, seen]);

  return (
    <section ref={rootRef} aria-labelledby="slider-title" className="overflow-hidden py-16 text-[#033C72] sm:py-20">
      <style>{`
        .ps-popup[open]{animation:ps-fade .25s ease}
        .ps-popup[open]>div{animation:ps-pop .4s cubic-bezier(.2,1.15,.35,1)}
        @keyframes ps-fade{from{opacity:0}}
        @keyframes ps-pop{from{opacity:0;transform:translateY(32px) scale(.95)}}
        @media (prefers-reduced-motion:reduce){.ps-popup[open],.ps-popup[open]>div{animation:none}}
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="slider-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl">Shop for your pet</h2>
            <p className="mt-2 text-[#52637A]">Tap a product to buy it or ask us about it.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/shop" className={`mr-2 rounded-full py-2 font-bold underline decoration-[#E28220] decoration-2 underline-offset-4 hover:text-[#A8560B] ${FOCUS}`}>View all</Link>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Stop the slider" : "Start the slider"} className={ROUND}>
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button type="button" onClick={() => step(-1)} aria-label="Previous products" className={`${ROUND} hidden sm:grid`}><ArrowLeft size={20} /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next products" className={`${ROUND} hidden sm:grid`}><ArrowRight size={20} /></button>
          </div>
        </div>

        {/* 2 products on phones, 3 on tablets, 4 on computers */}
        <ul
          ref={railRef}
          onPointerEnter={(e) => e.pointerType === "mouse" && pause()}
          onPointerLeave={(e) => e.pointerType === "mouse" && resume()}
          onTouchStart={pause}
          onTouchEnd={() => resume(1500)}
          onTouchCancel={() => resume(1500)}
          onFocus={(e) => e.target.matches(":focus-visible") && pause()}
          onBlur={() => resume()}
          className="-mx-2 mt-7 flex overflow-x-auto pb-6 [scrollbar-width:none]"
        >
          {[...products, ...products].map((p, i) => {
            const copy = i >= products.length;
            return (
              <li key={i} aria-hidden={copy || undefined} className="w-1/2 shrink-0 px-1 sm:w-1/3 sm:px-2 lg:w-1/4">
                <button type="button" tabIndex={copy ? -1 : undefined} onClick={() => setOpen(p)} className={`group flex h-full w-full cursor-pointer flex-col rounded-3xl bg-white p-1 pb-2.5 text-left shadow-[0_6px_20px_-12px_rgba(3,60,114,.35)] transition-shadow duration-300 hover:shadow-[0_18px_34px_-16px_rgba(3,60,114,.5)] sm:p-2 sm:pb-3.5 ${FOCUS}`}>
                  <span className="relative block aspect-square w-full overflow-hidden rounded-2xl">
                    <Photo src={p.image} alt={copy ? "" : p.name} sizes="(max-width:639px) 50vw, (max-width:1023px) 33vw, 320px" className="object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
                  </span>
                  <span className="mt-3 line-clamp-2 px-2 min-h-[2.75em] text-sm font-semibold leading-snug sm:text-[15px]">{p.name}</span>
                  <span className="mt-auto block px-2 pt-2 text-lg font-extrabold">
                    {p.priceFrom && <span className="mr-1 text-xs font-medium">From</span>}
                    {rupees(p.price)}
                  </span>
                  <span className="mx-1.5 mt-2.5 block rounded-full bg-[#E28220] py-2.5 text-center text-sm font-bold text-[#06284c] transition-colors group-hover:bg-[#033C72] group-hover:text-white">Buy now</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {open && <Popup key={open.id} product={open} onClose={() => setOpen(null)} />}
    </section>
  );
}