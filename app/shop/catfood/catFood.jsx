"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Figtree, Fredoka } from "next/font/google";
import products from "../../data/catfood.json";

const body = Figtree({ subsets: ["latin"], display: "swap" });
const display = Fredoka({ subsets: ["latin"], display: "swap" });
const WHATSAPP = "923014288772";
const LOGO = "/imgs/logo1.png";
const PER_PAGE = 15;
const FILTERS = ["All", "Kitten", "Jelly", "Royal Canin", "Mera", "Petline", "Reflex", "Whiskas", "Josera"];

const priceText = (p) => `${p.priceFrom ? "From " : ""}Rs ${p.price.toLocaleString("en-PK")}`;
const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const order = (p) => wa(`Hello PetsFriendly! I want to order:\n${p.name}\nPrice: ${priceText(p)}`);
const shopify = ({ src, width }) => `${src}${src.includes("?") ? "&" : "?"}width=${width}`;
const loaderFor = (src) => (src.includes("cdn.shopify.com") ? shopify : undefined);

const pageList = (page, pages) => {
  const near = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
  const list = [...new Set(near)];
  return list.flatMap((n, i) => (i && n - list[i - 1] > 1 ? [`gap${n}`, n] : [n]));
};

// paw prints: left %, top px, size px, parallax speed
const PAWS = [[4, 520, 70, -0.25], [88, 760, 110, -0.45], [10, 1150, 90, -0.3], [80, 1500, 60, -0.15], [45, 1900, 120, -0.5]];

const CSS = `
.cf{--sy:0;--px:0;--py:0}
.cf .bar{transform-origin:left;transform:scaleX(var(--prog,0))}
.cf .p1{transform:translate3d(calc(var(--px)*-14px),calc(var(--sy)*.22px + var(--py)*-10px),0)}
.cf .p2{transform:translate3d(calc(var(--px)*22px),calc(var(--sy)*-.08px + var(--py)*16px),0)}
.cf .word{transform:translateX(calc(var(--sy)*-.35px))}
.cf .rise{animation:rise .8s cubic-bezier(.2,.8,.2,1) backwards}
.cf .float{animation:float 5s ease-in-out infinite}
.cf .whisk{transform-origin:50% 68%;animation:whisk 3s ease-in-out infinite}
.cf .run{animation:run 24s linear infinite}
.cf .run:hover{animation-play-state:paused}
.cf .card{animation:rise .6s cubic-bezier(.2,.8,.2,1) backwards}
.cf .tilt{transform:perspective(800px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .2s,box-shadow .3s}
.cf .tilt:hover{box-shadow:0 30px 55px -18px rgba(16,53,92,.4)}
.cf .glare{background:radial-gradient(240px at var(--mx,50%) var(--my,50%),rgba(255,109,0,.18),transparent);opacity:0;transition:opacity .3s}
.cf .tilt:hover .glare{opacity:1}
.cf dialog[open]>div{animation:pop .35s cubic-bezier(.2,1.3,.4,1)}
.cf .ping{animation:ping 2.2s ease-out infinite}
@keyframes rise{from{opacity:0;translate:0 40px;scale:.95}}
@keyframes float{50%{translate:0 -14px}}
@keyframes whisk{50%{rotate:2.5deg}}
@keyframes run{to{transform:translateX(-50%)}}
@keyframes pop{from{opacity:0;scale:.85}}
@keyframes ping{80%,100%{scale:1.8;opacity:0}}
@media (prefers-reduced-motion:reduce){.cf *{animation:none!important;transition:none!important}.cf .p1,.cf .p2,.cf .word,.cf .tilt{transform:none}}
`;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#10355C] focus-visible:ring-offset-2";
const ARROW = `grid size-12 cursor-pointer place-items-center rounded-full bg-[#10355C] text-white transition hover:scale-110 hover:bg-[#FF6D00] disabled:pointer-events-none disabled:opacity-30 ${FOCUS}`;

const Icon = ({ d, className = "size-5" }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d={d} />
  </svg>
);
const Paw = (props) => (
  <svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor" {...props}>
    <ellipse cx="32" cy="44" rx="16" ry="13" /><circle cx="11" cy="28" r="7" /><circle cx="24" cy="15" r="7" /><circle cx="40" cy="15" r="7" /><circle cx="53" cy="28" r="7" />
  </svg>
);
const CHAT = "M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5A8.5 8.5 0 1 1 21 11.5Z";
const SEARCH = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5";

// 3D tilt + glow that follows the mouse
const tilt = (e) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
  el.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
};
const untilt = (e) => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};

export default function CatFood() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(null);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const dialogRef = useRef(null);
  const closeZoom = () => dialogRef.current?.close();

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((p) => {
    const name = p.name.toLowerCase();
    return (filter === "All" || name.includes(filter.toLowerCase())) && words.every((w) => name.includes(w));
  });
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const goTo = (n) => {
    setPage(n);
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const pick = (f) => {
    setFilter(f);
    setPage(1);
  };

  // parallax: scroll and mouse positions go into CSS variables (no re-render)
  useEffect(() => {
    const root = rootRef.current;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--sy", window.scrollY);
        root.style.setProperty("--prog", max > 0 ? window.scrollY / max : 0);
      });
    };
    const onMove = (e) => {
      root.style.setProperty("--px", e.clientX / window.innerWidth - 0.5);
      root.style.setProperty("--py", e.clientY / window.innerHeight - 0.5);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    if (!zoom) return;
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [zoom]);

  return (
    <main ref={rootRef} className={`cf ${body.className} relative min-h-screen overflow-x-clip bg-white pb-24 text-[#10355C]`}>
      <style>{CSS}</style>
      <div className="bar fixed inset-x-0 top-0 z-40 h-1.5 bg-[#FF6D00]" />

      {PAWS.map(([left, top, size, speed]) => (
        <div key={top} className="pointer-events-none absolute text-[#FF6D00]/10" style={{ left: `${left}%`, top, transform: `translateY(calc(var(--sy) * ${speed}px)) rotate(${left - 40}deg)` }}>
          <Paw width={size} height={size} />
        </div>
      ))}

      <div className="relative mx-auto max-w-7xl px-3 sm:px-6">
       

      </div>

      {/* full width banner */}
      <div className="relative">
        <Image
          src="/imgs/catfood.jpg"
          alt="Cat Food"
          width={1920}
          height={650}
          priority
          sizes="100vw"
          className="block h-auto w-full"
        />
        {/* light orange layer: /25 = 25%, change it to make it lighter or stronger */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FF6D00]/25" />
      </div>

      {/* moving brand ribbon, click a brand to filter */}
      <div className="relative my-8 -rotate-2 overflow-hidden bg-[#10355C] py-3 text-white sm:my-14">
        <div className="run flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex">
              {[...FILTERS.slice(1), ...FILTERS.slice(1)].map((f, i) => (
                <button key={i} type="button" tabIndex={-1} onClick={() => { pick(f); goTo(1); }} className={`${display.className} flex cursor-pointer items-center gap-6 px-3 text-2xl font-semibold hover:text-[#FF6D00]`}>
                  {f} <Paw className="size-5 text-[#FF6D00]" />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section ref={listRef} aria-label="Cat food products" className="relative mx-auto max-w-7xl scroll-mt-[var(--dock,0px)] px-3 pt-3 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="flex h-12 shrink-0 items-center gap-3 rounded-full bg-[#F1F4F8] px-5 focus-within:ring-2 focus-within:ring-[#10355C] lg:w-80">
            <Icon d={SEARCH} />
            <span className="sr-only">Search cat food</span>
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search cat food" className="w-full min-w-0 bg-transparent outline-none placeholder:text-[#52637A]" />
          </label>
          <div role="group" aria-label="Quick filters" className="flex gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => pick(f)} className={`h-11 shrink-0 cursor-pointer rounded-full px-5 text-sm font-bold transition active:scale-90 ${FOCUS} ${filter === f ? "bg-[#10355C] text-white" : "bg-[#F1F4F8] hover:-translate-y-0.5"}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="sr-only">{found.length} products, page {page} of {pages}</p>

        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((p, i) => (
            <li key={p.id} className="card" style={{ animationDelay: `${i * 80}ms` }}>
              <div onPointerMove={tilt} onPointerLeave={untilt} className="tilt group relative flex h-full flex-col rounded-[28px] border-2 border-[#E9EEF4] bg-white p-2 hover:border-[#FF6D00] sm:p-3">
                {/* cat ears, shown on hover */}
                {["left-7", "right-7 -scale-x-100"].map((side) => (
                  <span key={side} aria-hidden="true" className={`absolute -top-6 h-6 w-10 translate-y-2 bg-[#FF6D00] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 ${side}`} style={{ clipPath: "polygon(0 100%, 18% 0, 100% 100%)" }} />
                ))}
                <button type="button" onClick={() => setZoom(p)} aria-label={`View full picture of ${p.name}`} className={`relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-[22px] bg-white ${FOCUS}`}>
                  <Image loader={loaderFor(p.image)} src={p.image} alt="" fill sizes="(max-width:767px) 50vw, 300px" className="object-contain p-1 transition-transform duration-500 group-hover:scale-110" />
                  <span className="glare pointer-events-none absolute inset-0" />
                  <span className="absolute inset-x-3 bottom-3 translate-y-16 rounded-full bg-[#0B2747]/90 py-2 text-xs font-bold text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0">
                    View picture
                  </span>
                </button>
                <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
                  <h2 title={p.name} className="line-clamp-2 min-h-[2.75em] text-sm font-semibold leading-snug sm:text-base">{p.name}</h2>
                  <p className={`${display.className} mt-2 text-2xl font-semibold sm:text-3xl`}>
                    <span className={`mr-1.5 text-sm font-medium ${p.priceFrom ? "" : "hidden"}`}>From</span>
                    Rs {p.price.toLocaleString("en-PK")}
                  </p>
                  <a href={order(p)} target="_blank" rel="noopener noreferrer" aria-label={`Order ${p.name} on WhatsApp`} className={`mt-3 flex h-11 items-center justify-center gap-2 rounded-full bg-[#10355C] text-sm font-bold text-white transition hover:bg-[#FF6D00] hover:text-[#0B2747] active:scale-95 ${FOCUS}`}>
                    <Icon d={CHAT} /> Order now
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {found.length === 0 && (
          <div className="py-16 text-center">
            <p className={`${display.className} text-2xl font-semibold`}>No cat food found</p>
            <button type="button" onClick={() => { setQuery(""); pick("All"); }} className={`mt-5 h-12 cursor-pointer rounded-full bg-[#10355C] px-6 font-bold text-white ${FOCUS}`}>
              Show all products
            </button>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-3">
            <button type="button" aria-label="Previous page" className={ARROW} disabled={page === 1} onClick={() => goTo(page - 1)}><Icon d="M15 5l-7 7 7 7" /></button>
            <p className="min-w-20 text-center font-bold sm:hidden">{page} / {pages}</p>
            <div className="hidden gap-1 sm:flex">
              {pageList(page, pages).map((n) =>
                typeof n === "string" ? <span key={n} className="self-center">…</span> : (
                  <button key={n} type="button" onClick={() => goTo(n)} aria-current={n === page ? "page" : undefined} className={`size-11 cursor-pointer rounded-full font-bold ${FOCUS} ${n === page ? "bg-[#FF6D00]" : "hover:bg-[#F1F4F8]"}`}>{n}</button>
                )
              )}
            </div>
            <button type="button" aria-label="Next page" className={ARROW} disabled={page === pages} onClick={() => goTo(page + 1)}><Icon d="M9 5l7 7-7 7" /></button>
          </nav>
        )}
      </section>

      {/* order section: picture left, text right (stacked on phones) */}
      <section aria-labelledby="order-title" className="relative mx-auto mt-16 grid max-w-7xl items-center gap-2 px-5 sm:mt-24 sm:px-6 md:grid-cols-2 md:gap-10">
        <Image
          src="/imgs/catfood01.jpg"
          alt="Ginger cat reaching for a bowl of cat food, with food packs around it"
          width={1024}
          height={1024}
          sizes="(max-width:767px) 100vw, 620px"
          className="h-auto w-full mix-blend-multiply"
        />
        <div className="pb-4 text-center md:text-left">
          <h2 id="order-title" className={`${display.className} text-balance text-4xl font-semibold leading-none tracking-tight sm:text-5xl lg:text-6xl`}>
            Tell us what your cat likes to eat
          </h2>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[#52637A] sm:text-lg md:mx-0">
            Send us the brand, the flavour and the pack size. We will reply on WhatsApp with the price and what is available.
          </p>
          <a
            href={wa("Hello PetsFriendly! I want to order pet food.\nBrand:\nFlavour:\nPack size:")}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-8 inline-flex h-14 items-center justify-center gap-3 rounded-full bg-[#FF6D00] px-8 text-lg font-bold text-[#0B2747] transition hover:bg-[#10355C] hover:text-white active:scale-95 ${FOCUS}`}
          >
            <Icon d={CHAT} className="size-6" /> Order your pet food
          </a>
        </div>
      </section>

      {/* floating WhatsApp button */}
      <a href={wa("Hello PetsFriendly! I want to order cat food.")} target="_blank" rel="noopener noreferrer" aria-label="Order on WhatsApp" className={`fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-[#FF6D00] text-[#0B2747] shadow-xl transition hover:scale-110 ${FOCUS}`}>
        <span className="ping absolute inset-0 rounded-full border-2 border-[#FF6D00]" />
        <Icon d={CHAT} className="size-7" />
      </a>

      {zoom && (
        <dialog ref={dialogRef} aria-label={zoom.name} onClose={() => setZoom(null)} onClick={(e) => e.target === e.currentTarget && closeZoom()} className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-center justify-center border-0 bg-[#0B2747]/80 p-3 text-[#10355C] backdrop-blur-md sm:p-8">
          <div className="relative flex h-full max-h-[820px] w-full max-w-5xl flex-col overflow-hidden rounded-[32px] bg-white md:flex-row">
            <div className="relative min-h-0 flex-1">
              <Image loader={loaderFor(zoom.image)} src={zoom.image} alt={zoom.name} fill sizes="(max-width:767px) 100vw, 700px" className="object-contain p-5 pt-16 md:p-10" />
            </div>
            <div className="flex flex-col justify-end p-5 md:w-80 md:p-8">
              <p className="text-lg font-semibold md:text-2xl">{zoom.name}</p>
              <p className={`${display.className} mt-2 text-3xl font-semibold`}>{priceText(zoom)}</p>
              <a href={order(zoom)} target="_blank" rel="noopener noreferrer" className={`mt-5 flex h-13 items-center justify-center gap-2 rounded-full bg-[#FF6D00] font-bold text-[#0B2747] ${FOCUS}`}>
                <Icon d={CHAT} /> Order on WhatsApp
              </a>
            </div>
            <button type="button" onClick={closeZoom} className={`absolute right-3 top-3 h-11 cursor-pointer rounded-full bg-[#10355C] px-5 text-sm font-bold text-white ${FOCUS}`}>
              Cancel
            </button>
          </div>
        </dialog>
      )}
    </main>
  );
}