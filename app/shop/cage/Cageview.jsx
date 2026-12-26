"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Figtree } from "next/font/google";
import cages from "../../data/cageprod.json";
import OurProducts from "./Ourproducts";

const font = Figtree({ subsets: ["latin"], display: "swap" });
const WHATSAPP = "923014288772";
const LOGO = "/imgs/logo1.png"; // put the logo in public/imgs/

const BIRDS = {
  Cockatiel: { urdu: "کاکٹیل", tip: "Add perches and toys, and give daily time outside the cage." },
  Lovebird: { urdu: "لو برڈ", tip: "Very playful: keep toys inside and go 1.5x bigger for breeding." },
  Budgerigar: { urdu: "بجری", tip: "Width matters more than height, so they can fly side to side." },
  "Alexandrine Parakeet": { urdu: "را طوطا", tip: "Strong beak and long tail: choose thick bars and extra room." },
  Finch: { urdu: "فنچ", tip: "Narrow bar spacing keeps these small birds safe." },
  Hens: { urdu: "مرغی", tip: "Keep it shaded, dry and easy to clean." },
};
const TYPES = [...new Set(cages.map((c) => c.type))];

const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const priceText = (c) =>
  c.price == null ? "Contact for price" : `Rs ${c.price.toLocaleString("en-PK")}`;
const imgSrc = (src) => (src.startsWith("http") ? src : `/${src}`);
// all pictures of a cage: "images" when present, otherwise the single "image"
const pics = (c) => (c.images?.length ? c.images : [c.image]).filter(Boolean);
const order = (c) =>
  wa(`Hello PetsFriendly! I want to order:\n${c.name}\nSize: ${c.dimensions || "Please confirm"}\nPrice: ${priceText(c)}`);

// "24\" x 18\" x 24\" (...)" or "4ft x 4ft x 3ft"  ->  inches
// returns null when all 3 sizes are not available
const size = (c) => {
  const main = (c.dimensions || "").split("(")[0];
  const nums = main.match(/\d+(\.\d+)?/g);
  if (!nums || nums.length < 3) return null;
  const [w, d, h] = nums.map((n) => Number(n) * (main.includes("ft") ? 12 : 1));
  return { w, d, h };
};
const SIZED = cages.filter(size);
const MAX_W = Math.max(...SIZED.map((c) => size(c).w));

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D00] focus-visible:ring-offset-2";
// thin lines that look like cage wire
const WIRE = {
  backgroundImage:
    "repeating-linear-gradient(90deg,currentColor 0 1.5px,transparent 1.5px 12px),linear-gradient(currentColor 2px,transparent 2px)",
  backgroundSize: "auto, 100% 33%",
};

export default function CagesView() {
  const [type, setType] = useState("All");
  const [zoom, setZoom] = useState(null); // cage whose picture is open
  const dialogRef = useRef(null);
  const closeZoom = () => dialogRef.current?.close();

  useEffect(() => {
    if (!zoom) return;
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // stop the page scrolling behind
    return () => {
      document.body.style.overflow = previous;
    };
  }, [zoom]);

  const shown = type === "All" ? cages : cages.filter((c) => c.type === type);

  return (
    <main className={`${font.className} min-h-screen bg-[#F4F7FA] pb-16 text-[#0B2747]`}>
      {/* header */}
      <header className="relative isolate overflow-hidden rounded-b-[36px] bg-[#0B2747] px-4 py-10 text-center text-white sm:py-14">
        <div aria-hidden="true" className="absolute inset-0 -z-10 text-white/[.07]" style={WIRE} />
        <div className="mx-auto w-fit rounded-3xl bg-white px-5 py-2 shadow-2xl">
          <Image src={LOGO} alt="PetsFriendly and Veterinary Products" width={930} height={328} priority className="h-auto w-56 sm:w-72" />
        </div>
        <h1 className="mt-6 text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">
          Bird and hen cages in Lahore
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-white/80 sm:text-lg">
          Pick your bird and find the cage size that suits it.
        </p>
        <p dir="rtl" lang="ur" className="mt-2 text-lg leading-loose text-[#FFB880]">
          ہر پرندے کے لیے مناسب سائز کا پنجرہ
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        {/* size chart drawn to scale */}
        <section aria-labelledby="sizes" className="mt-8 rounded-3xl bg-white p-5 shadow-[0_18px_50px_rgba(16,53,92,.10)]">
          <h2 id="sizes" className="text-2xl font-extrabold">Compare sizes</h2>
          <p className="text-sm text-[#52637A]">Widths and heights are drawn to scale. Tap a cage to see it.</p>
          <div className="mt-5 flex items-end gap-4 overflow-x-auto border-b-4 border-[#E3EAF1] px-1 pt-1">
            {SIZED.map((c) => {
              const { w, h } = size(c);
              const on = type === c.type;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setType(c.type)}
                  aria-label={`${c.name}, ${c.dimensions}`}
                  aria-pressed={on}
                  className={`flex shrink-0 cursor-pointer flex-col items-center gap-1 pb-2 ${FOCUS}`}
                >
                  <span className="text-xs font-bold">{w}″ × {h}″</span>
                  <span
                    className={`block rounded-t-xl border-2 transition-colors ${on ? "border-[#FF6D00] bg-[#FFF0E4] text-[#FF6D00]/60" : "border-[#10355C] text-[#10355C]/30"}`}
                    style={{ ...WIRE, width: (w / MAX_W) * 170, height: (h / MAX_W) * 170 }}
                  />
                  <span className="max-w-24 text-xs text-[#52637A]">{c.type}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* bird filter */}
        <div role="group" aria-label="Choose your bird" className="sticky top-[var(--dock,0px)] z-20 flex gap-2 overflow-x-auto bg-[#F4F7FA]/90 px-1 py-4 backdrop-blur">
          {["All", ...TYPES].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              aria-pressed={type === t}
              className={`h-11 shrink-0 cursor-pointer rounded-full border px-5 text-sm font-bold ${FOCUS} ${type === t ? "border-[#10355C] bg-[#10355C] text-white" : "border-[#D9E2EC] bg-white hover:border-[#10355C]"}`}
            >
              {t === "All" ? "All cages" : t}
            </button>
          ))}
        </div>

        {/* cages */}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => {
            const bird = BIRDS[c.type];
            const s = size(c);
            const [first, second] = pics(c);
            return (
              <li key={c.id} className="flex flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-[#E3EAF1] transition-shadow hover:shadow-[0_22px_48px_rgba(16,53,92,.16)]">
                <div className="relative aspect-[4/3] bg-white">
                  {first && (
                    <button
                      type="button"
                      onClick={() => setZoom(c)}
                      aria-label={`View larger picture of ${c.name}`}
                      className="group absolute inset-0 cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF6D00]"
                    >
                      <Image src={imgSrc(first)} alt={`${c.name} in Lahore`} fill sizes="(max-width:639px) 100vw, (max-width:1023px) 50vw, 370px" className={`object-contain p-5 transition-opacity duration-300 ${second ? "group-hover:opacity-0 group-focus-visible:opacity-0" : ""}`} />
                      {/* second picture fades in on hover */}
                      {second && (
                        <Image src={imgSrc(second)} alt="" fill sizes="(max-width:639px) 100vw, (max-width:1023px) 50vw, 370px" className="object-contain p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                      )}
                    </button>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3 text-sm font-bold text-[#B84A00]">
                    <span>{c.type}</span>
                    <span dir="rtl" lang="ur" className="text-lg">{bird?.urdu}</span>
                  </div>
                  <h3 className="mt-1 text-xl font-extrabold leading-tight">{c.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52637A]">{c.description}</p>

                  {s && (
                    <dl className="mt-4 grid grid-cols-3 divide-x divide-[#E3EAF1] rounded-2xl bg-[#F4F7FA] py-2.5 text-center">
                      {[["Width", s.w], ["Depth", s.d], ["Height", s.h]].map(([label, v]) => (
                        <div key={label}>
                          <dt className="text-xs text-[#52637A]">{label}</dt>
                          <dd className="text-lg font-extrabold">{v}″</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {bird && <p className="mt-3 rounded-2xl bg-[#FFF0E4] p-3 text-[13px] font-medium">{bird.tip}</p>}

                  <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                    <p>
                      <span className="block text-2xl font-extrabold text-[#10355C]">{priceText(c)}</span>
                      <span className="text-xs text-[#6B7B8F]">{c.unit}</span>
                    </p>
                    <a href={order(c)} target="_blank" rel="noopener noreferrer" className={`rounded-full bg-[#FF6D00] px-5 py-3 text-sm font-bold transition-colors hover:bg-[#10355C] hover:text-white ${FOCUS}`}>
                      Order on WhatsApp
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* custom size */}
        <section className="mt-12 rounded-[32px] bg-[linear-gradient(135deg,#FF8A3D,#FF6D00)] p-7 text-center sm:p-10">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Need a different size?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm sm:text-base">
            Send us your bird type, the number of birds and your space. We will reply with what is available.
          </p>
          <a href={wa("Hello PetsFriendly! I need a cage in a different size.\nBird:\nNumber of birds:\nSpace available:")} target="_blank" rel="noopener noreferrer" className={`mt-5 inline-block rounded-full bg-[#0B2747] px-7 py-3.5 font-bold text-white ${FOCUS}`}>
            Ask about your size
          </a>
        </section>
      </div>
      <OurProducts/>

      {/* large picture: Cancel button, Esc key or a click outside closes it */}
      {zoom && (
        <dialog
          ref={dialogRef}
          aria-label={zoom.name}
          onClose={() => setZoom(null)}
          onClick={(e) => e.target === e.currentTarget && closeZoom()}
          className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-center justify-center border-0 bg-[#0B2747]/90 p-3 text-[#0B2747] sm:p-8"
        >
          <div className="flex h-full max-h-[900px] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-[#E3EAF1] p-3 pl-5">
              <h2 className="text-lg font-extrabold leading-tight">{zoom.name}</h2>
              <button type="button" onClick={closeZoom} className={`h-11 shrink-0 cursor-pointer rounded-full bg-[#10355C] px-5 text-sm font-bold text-white hover:bg-[#0B2747] ${FOCUS}`}>
                ✕ Cancel
              </button>
            </div>
            {/* all pictures: side by side, stacked on phones */}
            <div className="flex min-h-0 flex-1 flex-col bg-white sm:flex-row">
              {pics(zoom).map((src, i) => (
                <div key={src} className="relative min-h-0 min-w-0 flex-1">
                  <Image src={imgSrc(src)} alt={`${zoom.name} in Lahore, picture ${i + 1}`} fill sizes="(max-width:896px) 100vw, 896px" className="object-contain p-4" />
                </div>
              ))}
            </div>
          </div>
        </dialog>
      )}
    </main>
  );
}