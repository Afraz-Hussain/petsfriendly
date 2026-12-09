"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Fraunces, Figtree } from "next/font/google";
import birds from "../../data/birdsprods.json";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const body = Figtree({ subsets: ["latin"], display: "swap" });

/* ---------- settings ---------- */
const WHATSAPP_NUMBER = "+923014288772";
// Put a wide photo of pets and birds here: public/imgs/hero/hero-pets-birds.jpg
// If the file is missing, the gradient and flying birds below still look finished.
const HERO_IMAGE = "/imgs/hero/hero-pets-birds.jpg";
const PAGE_SIZE = 36;
const DOCK_TOP = "top-[72px]"; // height of your site header, so the filter bar sticks below it

/* ---------- data ---------- */
// To show pets too: import pets from "../../data/petsprods.json" and add
// ...pets.map((p) => ({ ...p, kind: "pets" })), above the birds line.
const CATALOG = [
  ...birds.map((p) => ({ ...p, kind: "birds" })),
].map((p, order) => ({ ...p, uid: `${p.kind}-${p.id}`, order }));

const KINDS = [...new Set(CATALOG.map((p) => p.kind))];
const MULTI = KINDS.length > 1;
const KIND_LABEL = { pets: "Pets", birds: "Birds" };
const TYPES = [
  { key: "all", label: "All" },
  ...KINDS.map((k) => ({ key: k, label: KIND_LABEL[k] })),
];
const ONLY_BIRDS = !MULTI && KINDS[0] === "birds";
const SUBJECT = MULTI ? "Pet and bird" : ONLY_BIRDS ? "Bird and pigeon" : "Pet";
const HERO_TEXT = MULTI
  ? "Harnesses and litter trays for cats and dogs, drinkers and perches for pigeons and parrots, rings, nests and more. One shop for every animal at home, with retail and wholesale prices."
  : ONLY_BIRDS
  ? "Feeding trays, drinkers, perches, nests, rings, swings and heating bulbs for pigeons, parrots, finches and poultry, with retail and wholesale prices."
  : "Harnesses, litter trays, grooming tools, beds, bowls and toys for cats, dogs and rabbits, with retail and wholesale prices.";
const ABOUT_TEXT = MULTI
  ? "PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks everyday supplies for cats, dogs, rabbits and small pets, plus feeders, drinkers, perches, nests, rings and heating for pigeons, parrots, finches and poultry. Pet shops, lofts and clinics can order in bulk at wholesale rates."
  : ONLY_BIRDS
  ? "PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks feeding trays, drinkers, perches, nests, rings, swings and heating for pigeons, parrots, finches and poultry. Lofts, pet shops and farms can order in bulk at wholesale rates."
  : "PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks everyday supplies for cats, dogs, rabbits and small pets. Pet shops and clinics can order in bulk at wholesale rates.";

const HAS_RETAIL = CATALOG.some((p) => p.price_retail != null);

const TINTS = ["#E4EFFA", "#FCEBD6", "#E3F3E8", "#F4E6F2", "#FFF1C2", "#DFF2F1", "#FBE3E0", "#E9E6FA"];
const tintOf = (name) => TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

const categoriesFor = (type) => {
  const map = new Map();
  CATALOG.forEach((p) => {
    if (type === "all" || p.kind === type) map.set(p.category, (map.get(p.category) || 0) + 1);
  });
  return [...map].map(([name, count]) => ({ name, count }));
};

const SORT_LABELS = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name: A to Z",
};

const priceOf = (p, mode) => (mode === "wholesale" ? p.price_wholesale : p.price_retail);

const makeSorter = (sort, mode) => {
  if (sort === "name") return (a, b) => a.name.localeCompare(b.name);
  if (sort === "featured") return (a, b) => a.order - b.order;
  const dir = sort === "price-asc" ? 1 : -1;
  return (a, b) => {
    const x = priceOf(a, mode);
    const y = priceOf(b, mode);
    if (x == null && y == null) return a.order - b.order;
    if (x == null) return 1;
    if (y == null) return -1;
    return dir * (x - y);
  };
};

const formatPrice = (n) => (n == null ? "Ask price" : `Rs ${n.toLocaleString("en-PK")}`);

const saving = (p) =>
  p.price_retail && p.price_wholesale
    ? Math.round((1 - p.price_wholesale / p.price_retail) * 100)
    : 0;

const orderLink = (p, mode) => {
  const price = priceOf(p, mode);
  const line =
    price == null
      ? "Please share the price."
      : `${mode === "wholesale" ? "Wholesale" : "Retail"} price: ${formatPrice(price)} ${p.unit}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello PetsFriendly! I want to order:\n${p.name}\n${line}`
  )}`;
};

const imageAlt = (p) =>
  `${p.name} - ${p.category.toLowerCase()} for ${p.kind === "birds" ? "birds" : "pets"} in Lahore`;

/* ---------- page ---------- */
export default function PetsView({ initialCategory = null, initialType = "all" }) {
  const startType = TYPES.some((t) => t.key === initialType) ? initialType : "all";
  const [type, setType] = useState(startType);
  const [active, setActive] = useState(
    categoriesFor(startType).some((c) => c.name === initialCategory) ? initialCategory : null
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [mode, setMode] = useState(HAS_RETAIL ? "retail" : "wholesale");
  const [selected, setSelected] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const heroRef = useRef(null);
  const catalogRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  const categories = useMemo(() => categoriesFor(type), [type]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (type !== "all") url.searchParams.set("type", type);
    else url.searchParams.delete("type");
    if (active) url.searchParams.set("category", active);
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
  }, [type, active]);

  useEffect(() => setLimit(PAGE_SIZE), [type, active, query, sort]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((p) => type === "all" || p.kind === type)
      .filter((p) => !active || p.category === active)
      .filter(
        (p) => !q || [p.name, p.description, p.category].some((s) => s.toLowerCase().includes(q))
      )
      .sort(makeSorter(sort, mode));
  }, [type, active, query, sort, mode]);

  const shown = filtered.slice(0, limit);

  const toCatalog = () =>
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const changeType = (t) => {
    setType(t);
    setActive(null);
  };

  const goCategory = (kind, name) => {
    setType(kind);
    setActive(name);
    setTimeout(toCatalog, 50);
  };

  const resetAll = () => {
    setType("all");
    setActive(null);
    setQuery("");
    setSort("featured");
  };

  const kindNow = type !== "all" ? type : MULTI ? null : KINDS[0];
  const heading = active
    ? `${active}${kindNow === "birds" ? " for birds" : kindNow === "pets" ? " for pets" : ""}`
    : kindNow === "birds"
    ? "Bird supplies"
    : kindNow === "pets"
    ? "Pet supplies"
    : "Pets and birds";

  const rise = {
    hidden: { opacity: 0, y: 26 },
    show: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: 0.12 + i * 0.1, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] },
    }),
  };

  return (
    <main className={`${body.className} min-h-screen bg-[#0A2540] text-[#0A2540]`}>
      {/* ---------- hero ---------- */}
      <section ref={heroRef} className="relative isolate min-h-[92svh] overflow-hidden text-white">
        <motion.div
          style={{ y: reduce ? 0 : heroY }}
          className="absolute inset-x-0 -top-[10%] -z-10 h-[125%]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_80%_15%,rgba(226,130,32,.38),transparent),radial-gradient(55%_70%_at_8%_95%,rgba(27,143,214,.35),transparent),linear-gradient(135deg,#031F3D,#033C72_55%,#0A5C9E)]" />
          <div
            role="img"
            aria-label="Cats, dogs, rabbits and birds"
            className="pf-zoom absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,25,48,.9)_0%,rgba(3,25,48,.6)_45%,rgba(3,25,48,.2)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(3,25,48,.7),transparent_45%)]" />
          <Flock />
        </motion.div>

        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-36 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-[1.5fr_.5fr] lg:px-8">
          <div>
            <motion.p
              custom={0}
              variants={rise}
              initial="hidden"
              animate="show"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[12.5px] font-medium ring-1 ring-white/25 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E28220]" />
              PetsFriendly, Bahria Town Lahore
            </motion.p>

            <motion.h1
              custom={1}
              variants={rise}
              initial="hidden"
              animate="show"
              className={`${display.className} mt-6 max-w-3xl text-[44px] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-[68px] lg:text-[84px]`}
            >
              {SUBJECT} supplies <span className="text-white/65">in Lahore</span>
            </motion.h1>

            <motion.p
              custom={2}
              variants={rise}
              initial="hidden"
              animate="show"
              className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-[17px]"
            >
              {HERO_TEXT}
            </motion.p>

            <motion.form
              custom={3}
              variants={rise}
              initial="hidden"
              animate="show"
              onSubmit={(e) => {
                e.preventDefault();
                toCatalog();
              }}
              className="mt-8 flex max-w-xl items-center gap-2 rounded-full bg-white/95 p-1.5 pl-5 text-[#0A2540] shadow-[0_20px_60px_rgba(0,0,0,.35)]"
            >
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ONLY_BIRDS ? "Search feeders, drinkers, perches, rings..." : "Search cat toys, pigeon feeders, harnesses..."}
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-[14.5px] outline-none placeholder:text-[#8A98A8]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#E28220] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#033C72] focus-visible:ring-2 focus-visible:ring-white"
              >
                Search
              </button>
            </motion.form>

            <motion.div
              custom={4}
              variants={rise}
              initial="hidden"
              animate="show"
              className="mt-4 flex flex-wrap gap-2.5"
            >
              {(MULTI ? KINDS.map((k) => [k, `Shop for ${k}`]) : []).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    changeType(k);
                    setTimeout(toCatalog, 50);
                  }}
                  className="rounded-full px-5 py-2.5 text-[14px] font-semibold ring-1 ring-white/40 backdrop-blur-md transition hover:bg-white hover:text-[#033C72]"
                >
                  {label}
                </button>
              ))}
            </motion.div>

            <motion.dl
              custom={5}
              variants={rise}
              initial="hidden"
              animate="show"
              className="mt-12 flex flex-wrap gap-x-10 gap-y-4"
            >
              {[
                ...KINDS.map((k) => [
                  CATALOG.filter((p) => p.kind === k).length,
                  `${k === "birds" ? "bird" : "pet"} products`,
                ]),
                [categoriesFor("all").length, "categories"],
              ].map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-[12.5px] text-white/70">{label}</dt>
                  <dd className={`${display.className} text-[34px] font-semibold leading-none`}>
                    {n}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.aside
            custom={4}
            variants={rise}
            initial="hidden"
            animate="show"
            className="hidden self-end rounded-[28px] bg-white/10 p-6 ring-1 ring-white/25 backdrop-blur-xl lg:block"
          >
            <p className={`${display.className} text-[24px] font-semibold`}>Visit the shop</p>
            <p className="mt-2 text-[14px] leading-relaxed text-white/80">
              Near Punjab Government Housing Society, Bahria Town, Lahore.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Hello PetsFriendly! I have a question."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#1DA851]"
            >
              <WhatsAppIcon />
              Message Dr. Atiq
            </a>
          </motion.aside>
        </div>
      </section>

      {/* ---------- catalog ---------- */}
      <div
        ref={catalogRef}
        id="catalog"
        className="relative -mt-12 scroll-mt-4 rounded-t-[40px] bg-[#F3F6F9] pb-20 pt-5 sm:pt-7"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`sticky ${DOCK_TOP} z-30`}>
            <div className="rounded-[28px] bg-white/80 p-2.5 shadow-[0_10px_40px_rgba(3,60,114,.1)] ring-1 ring-[#0A2540]/5 backdrop-blur-2xl sm:p-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {MULTI && (
                  <Segment id="type" label="Product type" value={type} onChange={changeType} options={TYPES} />
                )}

                <label className="relative order-last w-full min-w-[200px] flex-1 sm:order-none sm:w-auto">
                  <span className="sr-only">Search products</span>
                  <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A98A8]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products"
                    className="w-full rounded-full bg-[#E9EFF5] py-2.5 pl-11 pr-4 text-[14px] outline-none transition placeholder:text-[#8A98A8] focus:bg-white focus:ring-2 focus:ring-[#E28220]"
                  />
                </label>

                {HAS_RETAIL && (
                  <Segment
                    id="mode"
                    label="Price type"
                    value={mode}
                    onChange={setMode}
                    options={[
                      { key: "retail", label: "Retail" },
                      { key: "wholesale", label: "Wholesale" },
                    ]}
                  />
                )}

                <label className="relative">
                  <span className="sr-only">Sort products</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="cursor-pointer appearance-none rounded-full bg-[#E9EFF5] py-2.5 pl-4 pr-9 text-[13px] font-semibold outline-none focus:ring-2 focus:ring-[#E28220]"
                  >
                    {Object.entries(SORT_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6B7F]" />
                </label>
              </div>

              <div className="scrollbar-none -mx-1 mt-2.5 flex gap-2 overflow-x-auto px-1 pb-0.5">
                {categories.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-pressed={active === c.name}
                    onClick={() => setActive(active === c.name ? null : c.name)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-3.5 pr-2 text-[13px] font-semibold transition focus-visible:ring-2 focus-visible:ring-[#E28220] ${
                      active === c.name
                        ? "bg-[#033C72] text-white"
                        : "bg-white text-[#33475B] ring-1 ring-[#0A2540]/10 hover:ring-[#E28220]"
                    }`}
                  >
                    {c.name}
                    <span
                      className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[11px] ${
                        active === c.name ? "bg-[#E28220] text-white" : "bg-[#E9EFF5] text-[#5B6B7F]"
                      }`}
                    >
                      {c.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-6 mt-10 flex items-end justify-between gap-4">
            <div>
              <h2
                className={`${display.className} text-[30px] font-semibold leading-tight tracking-[-0.01em] sm:text-[42px]`}
              >
                {heading}
              </h2>
              <p className="mt-1 text-[13.5px] text-[#5B6B7F]" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? "product" : "products"}
                {query && <> matching “{query}”</>}
                {HAS_RETAIL && <>, showing {mode} prices</>}
              </p>
            </div>
            {(type !== "all" || active || query || sort !== "featured") && (
              <button
                type="button"
                onClick={resetAll}
                className="shrink-0 text-[13px] font-semibold text-[#033C72] underline decoration-[#E28220]/60 underline-offset-4 hover:decoration-[#E28220]"
              >
                Clear filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[32px] bg-white py-20 text-center">
              <p className={`${display.className} text-[26px] font-semibold`}>Nothing matches yet</p>
              <p className="mt-2 text-[14px] text-[#5B6B7F]">
                Try another word, or clear the filters to see everything.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-6 rounded-full bg-[#E28220] px-6 py-3 text-[14px] font-semibold text-white transition hover:bg-[#033C72]"
              >
                Show all products
              </button>
            </div>
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {shown.map((p) => (
                    <ProductCard key={p.uid} p={p} mode={mode} onOpen={setSelected} />
                  ))}
                </AnimatePresence>
              </ul>

              {filtered.length > shown.length && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setLimit((l) => l + PAGE_SIZE)}
                    className="rounded-full bg-[#033C72] px-8 py-3.5 text-[14px] font-semibold text-white transition hover:bg-[#E28220]"
                  >
                    Show {Math.min(PAGE_SIZE, filtered.length - shown.length)} more
                  </button>
                  <p className="mt-2 text-[12.5px] text-[#5B6B7F]">
                    {shown.length} of {filtered.length} shown
                  </p>
                </div>
              )}
            </>
          )}

          {/* about + crawlable category links */}
          <section
            aria-labelledby="about-heading"
            className="mt-20 grid gap-10 rounded-[36px] bg-white p-6 sm:p-10 lg:grid-cols-[1.1fr_.9fr]"
          >
            <div>
              <h2
                id="about-heading"
                className={`${display.className} text-[28px] font-semibold leading-tight sm:text-[36px]`}
              >
                {SUBJECT} shop in Bahria Town, Lahore
              </h2>
              <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-[#5B6B7F]">
                {ABOUT_TEXT}
              </p>
            </div>
            <nav aria-label="Shop by category" className="space-y-5">
              {KINDS.map((k) => [k, `For ${k}`]).map(([k, label]) => (
                <div key={k}>
                  <p className="text-[13px] font-semibold text-[#033C72]">{label}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {categoriesFor(k).map((c) => (
                      <li key={c.name}>
                        <a
                          href={`?type=${k}&category=${encodeURIComponent(c.name)}`}
                          onClick={(e) => {
                            e.preventDefault();
                            goCategory(k, c.name);
                          }}
                          className="inline-block rounded-full bg-[#F3F6F9] px-3.5 py-1.5 text-[13px] font-medium text-[#33475B] transition hover:bg-[#E28220] hover:text-white"
                        >
                          {c.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </section>

          {/* bulk quote */}
          <section className="relative mt-8 overflow-hidden rounded-[36px] bg-[#033C72] p-8 text-white sm:p-12">
            <div className="absolute inset-0 bg-[radial-gradient(50%_90%_at_90%_0%,rgba(226,130,32,.45),transparent)]" />
            <Flock dense />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2
                  className={`${display.className} max-w-lg text-[28px] font-semibold leading-tight sm:text-[40px]`}
                >
                  Stocking a pet shop, loft or farm?
                </h2>
                <p className="mt-3 max-w-md text-[14.5px] text-white/80">
                  Send your list on WhatsApp and we will reply with a bulk quote.
                </p>
              </div>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hello PetsFriendly! I want a bulk quote for pet and bird supplies."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-bold text-[#033C72] transition hover:bg-[#E28220] hover:text-white"
              >
                <WhatsAppIcon />
                Get a bulk quote
              </a>
            </div>
          </section>
        </div>
      </div>

      {/* ---------- quick view ---------- */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
          >
            <div
              aria-hidden="true"
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-[#031930]/60 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selected.name}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              className="relative grid max-h-[92vh] w-full overflow-y-auto rounded-t-[32px] bg-white shadow-2xl sm:max-w-4xl sm:grid-cols-[1.05fr_1fr] sm:rounded-[36px]"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#033C72] shadow transition hover:bg-[#E28220] hover:text-white"
              >
                <CloseIcon />
              </button>

              <div
                className="relative aspect-square sm:aspect-auto sm:min-h-[460px]"
                style={{ backgroundColor: tintOf(selected.category) }}
              >
                <Image
                  src={`/${selected.image}`}
                  alt={imageAlt(selected)}
                  fill
                  sizes="(max-width: 640px) 100vw, 450px"
                  className="object-contain p-8 mix-blend-multiply sm:p-12"
                />
              </div>

              <div className="flex flex-col p-6 sm:p-9">
                <button
                  type="button"
                  onClick={() => {
                    setType(selected.kind);
                    setActive(selected.category);
                    setSelected(null);
                  }}
                  className="self-start text-[13px] font-semibold text-[#E28220] hover:underline"
                >
                  {selected.category}
                </button>
                <h3
                  className={`${display.className} mt-1 text-[26px] font-semibold leading-tight sm:text-[32px]`}
                >
                  {selected.name}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#5B6B7F]">
                  {selected.description}
                </p>

                <div className={`mt-6 grid gap-2.5 ${HAS_RETAIL ? "grid-cols-2" : "grid-cols-1"}`}>
                  {HAS_RETAIL && (
                    <PriceBox
                      label="Retail"
                      value={selected.price_retail}
                      on={mode === "retail"}
                    />
                  )}
                  <PriceBox
                    label="Wholesale"
                    value={selected.price_wholesale}
                    on={mode === "wholesale"}
                    save={saving(selected)}
                  />
                </div>
                <p className="mt-2 text-[12px] text-[#8A98A8]">Prices are {selected.unit}.</p>

                <a
                  href={orderLink(selected, mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-[14.5px] font-bold text-white transition hover:bg-[#1DA851]"
                >
                  <WhatsAppIcon />
                  Order on WhatsApp
                </a>

                <Related selected={selected} onPick={setSelected} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .pf-zoom { animation: pfZoom 26s ease-out both; }
        @keyframes pfZoom { from { transform: scale(1.1); } to { transform: scale(1); } }
        .pf-bird { animation: pfDrift 16s ease-in-out infinite alternate; }
        @keyframes pfDrift { from { transform: translate(0,0); } to { transform: translate(34px,-14px); } }
        .pf-spot::after {
          content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0;
          background: radial-gradient(220px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,.75), transparent 70%);
          transition: opacity .3s;
        }
        .pf-spot:hover::after { opacity: 1; }
        .scrollbar-none { scrollbar-width: none; }
        .scrollbar-none::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) { .pf-zoom, .pf-bird { animation: none; } }
      `}</style>
    </main>
  );
}

/* ---------- pieces ---------- */
function ProductCard({ p, mode, onOpen }) {
  const value = priceOf(p, mode);
  const off = mode === "wholesale" ? saving(p) : 0;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22 }}
      className="group flex flex-col"
    >
      <button
        type="button"
        onClick={() => onOpen(p)}
        onMouseMove={onMove}
        aria-label={`Quick view: ${p.name}`}
        className="pf-spot relative aspect-square overflow-hidden rounded-[26px] outline-none focus-visible:ring-2 focus-visible:ring-[#E28220]"
        style={{ backgroundColor: tintOf(p.category) }}
      >
        <Image
          src={`/${p.image}`}
          alt={imageAlt(p)}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-contain p-6 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
        />
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11.5px] font-bold text-[#B45F0C]">
            Save {off}%
          </span>
        )}
      </button>

      <div className="px-1.5 pt-3">
        <p className="text-[12.5px] text-[#6B7B8F]">{p.category}</p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug sm:text-[15px]">
          {p.name}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className={`${display.className} text-[18px] font-semibold text-[#033C72] sm:text-[21px]`}>
            {formatPrice(value)}
          </p>
          <a
            href={orderLink(p, mode)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Order ${p.name} on WhatsApp`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#033C72] ring-1 ring-[#0A2540]/10 transition hover:bg-[#25D366] hover:text-white hover:ring-transparent"
          >
            <WhatsAppIcon />
          </a>
        </div>
      </div>
    </motion.li>
  );
}

function Related({ selected, onPick }) {
  const items = CATALOG.filter(
    (x) => x.kind === selected.kind && x.category === selected.category && x.uid !== selected.uid
  ).slice(0, 4);
  if (!items.length) return null;
  return (
    <div className="mt-7">
      <p className="text-[13px] font-semibold text-[#33475B]">More {selected.category.toLowerCase()}</p>
      <ul className="mt-2.5 flex gap-2.5">
        {items.map((r) => (
          <li key={r.uid}>
            <button
              type="button"
              onClick={() => onPick(r)}
              aria-label={r.name}
              title={r.name}
              className="relative block h-16 w-16 overflow-hidden rounded-2xl transition hover:ring-2 hover:ring-[#E28220]"
              style={{ backgroundColor: tintOf(r.category) }}
            >
              <Image
                src={`/${r.image}`}
                alt={r.name}
                fill
                sizes="64px"
                className="object-contain p-1.5 mix-blend-multiply"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PriceBox({ label, value, on, save = 0 }) {
  return (
    <div
      className={`rounded-2xl p-4 ring-1 ${
        on ? "bg-[#FFF6EA] ring-[#E28220]" : "bg-white ring-[#0A2540]/10"
      }`}
    >
      <p className="text-[12px] font-semibold text-[#8A98A8]">{label}</p>
      <p className={`${display.className} mt-1 text-[22px] font-semibold text-[#033C72]`}>
        {formatPrice(value)}
      </p>
      {save > 0 && <p className="mt-0.5 text-[11.5px] font-semibold text-[#B45F0C]">Save {save}%</p>}
    </div>
  );
}

function Segment({ id, label, value, onChange, options }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-[#E9EFF5] p-1">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          onClick={() => onChange(o.key)}
          className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#E28220] ${
            value === o.key ? "text-white" : "text-[#5B6B7F] hover:text-[#033C72]"
          }`}
        >
          {value === o.key && (
            <motion.span
              layoutId={`seg-${id}`}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-full bg-[#033C72]"
            />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

const FLOCK = [
  [8, 16, 1.2, 0],
  [17, 27, 0.8, 1.2],
  [27, 12, 0.6, 0.6],
  [58, 9, 0.5, 0.9],
  [70, 19, 1, 2],
  [81, 31, 0.7, 0.3],
  [89, 14, 0.9, 1.7],
];

function Flock({ dense = false }) {
  const birds = dense ? FLOCK.slice(3) : FLOCK;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {birds.map(([x, y, s, d], i) => (
        <svg
          key={i}
          viewBox="0 0 28 12"
          className="pf-bird absolute text-white/60"
          style={{ left: `${x}%`, top: `${y}%`, width: `${s * 38}px`, animationDelay: `${d}s` }}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1 8c4-7 9-7 13-1 4-6 9-6 13 1" />
        </svg>
      ))}
    </div>
  );
}

function SearchIcon({ className = "" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ChevronDown({ className = "" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5Z" />
      <path d="M9 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 1c-.2 1.2-1 2-2.2 2-3.5-.3-6.8-3.6-7.1-7.1 0-1.2.8-2 2-2.2l1 2L9 9.5Z" />
    </svg>
  );
}