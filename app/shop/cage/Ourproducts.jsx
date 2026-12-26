"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

// [Pexels photo id, name, pet, size]
const ITEMS = [
  [36681461, "Colourful hamster cages", "Small pets", "Small"],
  [11158654, "Red folding cat cage", "Cats", "Medium"],
  [20648122, "White lace bird cage", "Birds", "Small"],
  [17829768, "Wooden rabbit hutch", "Rabbits", "Large"],
  [28922245, "White indoor dog crate", "Dogs", "Large"],
  [38970260, "Vintage decor cages", "Birds", "Medium"],
  [21638515, "Hamster cage with deck", "Small pets", "Small"],
  [35173632, "Wicker cat carrier", "Cats", "Small"],
  [35651203, "Soft travel carrier", "Dogs", "Small"],
  [36842655, "Parakeet pair cage", "Birds", "Medium"],
  [28922222, "Heavy-duty dog crate", "Dogs", "Large"],
  [9769857, "Rabbit travel carrier", "Rabbits", "Small"],
  [37829438, "Wooden hanging bird cage", "Birds", "Medium"],
  [10459704, "Wooden-frame cat cage", "Cats", "Medium"],
  [14196574, "Guinea pig cage", "Small pets", "Medium"],
  [32707900, "Decorative bird cage", "Birds", "Medium"],
  [28922232, "Modern home dog crate", "Dogs", "Large"],
  [30276533, "Rabbit play pen", "Rabbits", "Large"],
  [36832113, "Lovebird vintage cage", "Birds", "Small"],
  [38560015, "Rolling pet carriers", "Dogs", "Medium"],
  [33258345, "Rustic dome cages", "Birds", "Medium"],
  [34201905, "Black wire cat cage", "Cats", "Large"],
  [3362697, "Wooden hamster house", "Small pets", "Small"],
  [28380854, "All-weather dog crate", "Dogs", "Large"],
  [8212807, "Black wire rabbit cage", "Rabbits", "Medium"],
  [22813870, "Budgie cage", "Birds", "Small"],
  [13526071, "White garden bird cage", "Birds", "Small"],
  [14649383, "Green mesh cat enclosure", "Cats", "Large"],
  [28381126, "Outdoor travel crate", "Dogs", "Large"],
  [35675912, "Cosy wooden hutch", "Rabbits", "Medium"],
  [32103554, "Hanging garden cage", "Birds", "Small"],
  [17725062, "Grey parrot cage", "Birds", "Large"],
  [28922233, "Living room dog crate", "Dogs", "Large"],
  [8178334, "Green parakeet cage", "Birds", "Medium"],
  [37785405, "Hanging cage collection", "Birds", "Small"],
  [2888319, "Parakeet group cage", "Birds", "Large"],
  [29822852, "Gift-ready dog crate", "Dogs", "Large"],
  [20224678, "Portable bird cages", "Birds", "Small"],
  [37656871, "Colourful bird cages", "Birds", "Small"],
  [8627012, "Rooftop hanging cages", "Birds", "Medium"],
];

// Shown as double-size tiles when no filter is on.
const FEATURED = new Set([36681461, 28922222, 33258345, 14649383]);

const PETS = ["All", "Birds", "Dogs", "Cats", "Rabbits", "Small pets"];
const SIZES = ["Any size", "Small", "Medium", "Large"];

const base = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb`;
const full = (id) => `${base(id)}&w=1400`;
const card = (id, w) => `${base(id)}&fit=crop&w=${w}&h=${w * 1.25}`; // 4:5, same shape as the tiles
const wa = (name, id) =>
  `https://wa.me/923014288772?text=${encodeURIComponent(
    `Hello PetsFriendly! Price and size please for: ${name}\nhttps://www.pexels.com/photo/${id}/`
  )}`;

const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#E38222]";

export default function OurProducts() {
  const [pet, setPet] = useState("All");
  const [size, setSize] = useState("Any size");
  const [open, setOpen] = useState(null); // position in `shown`, or null
  const dialog = useRef(null);

  const unfiltered = pet === "All" && size === "Any size";
  const shown = ITEMS.filter(
    ([, , p, s]) => (pet === "All" || p === pet) && (size === "Any size" || s === size)
  );
  const current = open === null ? null : shown[open];
  const step = (by) => setOpen((i) => (i + by + shown.length) % shown.length);
  const reset = () => {
    setPet("All");
    setSize("Any size");
  };

  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return;
    const el = dialog.current;
    if (!el.open) el.showModal(); // native dialog: traps focus, closes on Escape, returns focus
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      if (el.open) el.close();
    };
  }, [isOpen]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  return (
    <section aria-labelledby="our-products" className="mt-16">
      <div className="text-center">
        <h2 id="our-products" className="text-3xl font-extrabold tracking-tight text-[#003A70] sm:text-5xl">
          Our products
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-[#52637A]">
          Cages, crates, hutches and carriers for every pet at home. Tap a photo to see it bigger.
        </p>
      </div>

      <div role="group" aria-label="Filter by pet" className="mt-7 flex flex-wrap justify-center gap-2">
        {PETS.map((p) => {
          const active = pet === p;
          const count = p === "All" ? ITEMS.length : ITEMS.filter((item) => item[2] === p).length;
          return (
            <button
              key={p}
              type="button"
              aria-pressed={active}
              onClick={() => setPet(p)}
              className={`min-h-11 cursor-pointer rounded-full border px-5 py-2.5 text-sm font-bold transition-colors ${FOCUS} ${
                active
                  ? "border-[#003A70] bg-[#003A70] text-white"
                  : "border-[#D9E2EC] bg-white text-[#003A70] hover:border-[#E38222]"
              }`}
            >
              {p} <span className={`ml-1 font-semibold ${active ? "text-[#FFB15C]" : "text-[#52637A]"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div role="group" aria-label="Filter by size" className="mt-3 flex flex-wrap justify-center gap-x-1">
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={size === s}
            onClick={() => setSize(s)}
            className={`min-h-11 cursor-pointer rounded-lg px-3 text-sm font-bold underline-offset-8 transition-colors ${FOCUS} ${
              size === s
                ? "text-[#003A70] underline decoration-[#E38222] decoration-[3px]"
                : "text-[#52637A] hover:text-[#003A70]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <p role="status" className="sr-only">
        {shown.length} products shown
      </p>

      {shown.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-[#EEF3F8] px-6 py-14 text-center">
          <p className="font-bold text-[#003A70]">
            No {size.toLowerCase()} cages for {pet.toLowerCase()} yet.
          </p>
          <button
            type="button"
            onClick={reset}
            className={`mt-4 min-h-11 cursor-pointer rounded-full bg-[#003A70] px-6 py-2.5 text-sm font-bold text-white ${FOCUS}`}
          >
            Show all products
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid grid-flow-dense grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {shown.map(([id, name, kind, dimension], i) => {
            const big = unfiltered && FEATURED.has(id);
            return (
              <li
                key={id}
                className={`group relative overflow-hidden rounded-3xl bg-[#DCE5EE] shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl motion-reduce:transform-none ${
                  big ? "col-span-2 row-span-2 aspect-[4/5] md:aspect-auto" : "aspect-[4/5]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`View ${name}`}
                  className="peer absolute inset-0 cursor-zoom-in focus:outline-none"
                >
                  <img
                    src={card(id, 600)}
                    srcSet={`${card(id, 400)} 400w, ${card(id, 600)} 600w, ${card(id, 1000)} 1000w`}
                    sizes={
                      big
                        ? "(min-width: 1024px) 50vw, (min-width: 768px) 66vw, 100vw"
                        : "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                    }
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
                  />
                </button>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-2xl border-[3px] border-[#FFB15C] opacity-0 peer-focus-visible:opacity-100"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06203F] via-[#06203F]/75 to-transparent p-3 pt-9 text-white sm:p-4 sm:pt-12">
                  <p className="text-xs font-semibold text-[#FFB15C] sm:text-sm">
                    {kind}, {dimension.toLowerCase()}
                  </p>
                  <h3 className={`font-bold leading-tight ${big ? "text-xl sm:text-3xl" : "text-sm sm:text-lg"}`}>{name}</h3>
                  <a
                    href={wa(name, id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ask price for ${name} on WhatsApp`}
                    className={`pointer-events-auto mt-2 inline-flex min-h-11 items-center rounded-full bg-[#E38222] px-4 text-xs font-bold text-[#06203F] transition-colors hover:bg-white sm:text-sm ${FOCUS}`}
                  >
                    Ask price
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <dialog
        ref={dialog}
        aria-label={current ? current[1] : "Product photo"}
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none flex-col items-center justify-center gap-4 border-0 bg-[#031226] p-4 text-white open:flex"
      >
        {current && (
          <>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className={`min-h-11 cursor-pointer self-end rounded-full bg-white px-6 font-bold text-[#003A70] ${FOCUS}`}
            >
              Close
            </button>
            <img
              key={current[0]}
              src={full(current[0])}
              alt={current[1]}
              className="min-h-0 max-w-full flex-1 rounded-2xl object-contain"
            />
            <div className="text-center">
              <p className="text-xl font-bold">{current[1]}</p>
              <p className="mt-1 text-sm text-[#C9D6E4]">
                {current[2]}, {current[3].toLowerCase()} · {open + 1} of {shown.length}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {shown.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className={`h-12 w-12 cursor-pointer rounded-full border border-white/50 text-xl hover:bg-white hover:text-[#003A70] ${FOCUS}`}
                >
                  ←
                </button>
              )}
              <a
                href={wa(current[1], current[0])}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex h-12 items-center rounded-full bg-[#E38222] px-6 font-bold text-[#06203F] hover:bg-white ${FOCUS}`}
              >
                Ask price
              </a>
              {shown.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className={`h-12 w-12 cursor-pointer rounded-full border border-white/50 text-xl hover:bg-white hover:text-[#003A70] ${FOCUS}`}
                >
                  →
                </button>
              )}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}