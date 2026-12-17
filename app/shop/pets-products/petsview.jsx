"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Figtree } from "next/font/google";
import products from "../../data/birdsprods.json";

const font = Figtree({ subsets: ["latin"], display: "swap" });

/* ---------- settings ---------- */
const WHATSAPP_NUMBER = "+923014288772";
const HERO_IMAGE = "/imgs/pets-hero.png"; // the file goes in public/imgs/
const HERO_LAYER = 0.15; // strength of the orange layer: 0 = none, 1 = strongest
const PAGE_SIZE = 60; // 60 divides evenly into rows of 2, 3, 4 and 5
const DEFAULT_COLS = 4; // products per row on a computer when a visitor first opens the page: 3, 4 or 5
const COLUMN_CHOICES = [3, 4, 5];
const SIDEBAR_KEY = "pf-sidebar"; // remembers if the visitor hid the categories
const COLS_KEY = "pf-columns"; // remembers how many per row the visitor chose

// The strip at the bottom of the page. Keep only what your shop really offers.
const PROMISES = [
  { icon: "shield", title: "Cash on Delivery", text: "Pay safely at your doorstep" },
  { icon: "truck", title: "Nationwide Shipping", text: "Courier delivery in 2-4 days" },
  { icon: "heart", title: "Genuine Pet Care", text: "Authentic products for every pet" },
  {
    icon: "phone",
    title: "WhatsApp Helpline",
    text: "Quick help with diet and sizing",
    chat: true,
  },
];

/* ---------- data ---------- */
const count = (words) => products.filter((p) => words.test(`${p.name} ${p.category}`)).length;
const KIND =
  count(/\b(cat|dog|kitten|pupp|litter|rabbit|hamster)/i) >
  count(/\b(bird|pigeon|parrot|finch|poultry|dove|loft)/i)
    ? "pets"
    : "birds";

// To show both on one page: import the second file and add
// ...others.map((p) => ({ ...p, kind: "birds" })), below the products line.
const CATALOG = [...products.map((p) => ({ ...p, kind: KIND }))].map((p, order) => ({
  ...p,
  uid: `${p.kind}-${p.id}`,
  order,
}));

const KINDS = [...new Set(CATALOG.map((p) => p.kind))];
const MULTI = KINDS.length > 1;
const ONLY_BIRDS = !MULTI && KINDS[0] === "birds";
const KIND_LABEL = { pets: "Pets", birds: "Birds" };
const TYPES = [
  { key: "all", label: "All" },
  ...KINDS.map((k) => ({ key: k, label: KIND_LABEL[k] })),
];

const SUBJECT = MULTI ? "Pet and bird" : ONLY_BIRDS ? "Bird and pigeon" : "Pet";
const INTRO = MULTI
  ? "Harnesses, litter trays and toys for pets. Feeders, drinkers, perches and nests for birds."
  : ONLY_BIRDS
    ? "Feeding trays, drinkers, perches, nests, rings and heating for pigeons, parrots, finches and poultry."
    : "Grooming tools, shampoos, harnesses, litter, toys, beds and food for cats, dogs and small pets.";
const ABOUT_TEXT = MULTI
  ? "PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks everyday supplies for cats, dogs, rabbits and small pets, plus feeders, drinkers, perches, nests, rings and heating for pigeons, parrots, finches and poultry. Pet shops, lofts and clinics can order in bulk at wholesale rates."
  : ONLY_BIRDS
    ? "PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks feeding trays, drinkers, perches, nests, rings, swings and heating for pigeons, parrots, finches and poultry. Lofts, pet shops and farms can order in bulk at wholesale rates."
    : "PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks everyday supplies for cats, dogs, rabbits and small pets. Pet shops and clinics can order in bulk at wholesale rates.";
const BULK_FOR = KIND === "pets" && !MULTI ? "Pet shops and clinics" : "Pet shops, lofts and farms";

const HAS_RETAIL = CATALOG.some((p) => p.price_retail != null);
const MODES = [
  { key: "retail", label: "Retail" },
  { key: "wholesale", label: "Wholesale" },
];
const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "name", label: "Name: A to Z" },
];

/* ---------- helpers ---------- */
const categoriesFor = (type) => {
  const map = new Map();
  CATALOG.forEach((p) => {
    if (type === "all" || p.kind === type) map.set(p.category, (map.get(p.category) || 0) + 1);
  });
  return [...map].map(([name, count]) => ({ name, count }));
};

// the bar that overlaps the bottom of the header picture
const STATS = [
  { icon: "box", big: `${CATALOG.length}`, label: "Products" },
  { icon: "tag", big: `${categoriesFor("all").length}`, label: "Categories" },
  { icon: "shield", big: "COD", label: "Pay at doorstep" },
  { icon: "truck", big: "2-4 days", label: "Courier delivery" },
];

// a small picture for each category (matched on the category name)
const EMOJIS = [
  [/groom/i, "✂️"],
  [/shampoo|spray|bath/i, "🧴"],
  [/collar|harness|leash/i, "🦮"],
  [/toy/i, "🧶"],
  [/litter/i, "🧺"],
  [/treat|food/i, "🍖"],
  [/drinker|water/i, "💧"],
  [/scratch/i, "🐈"],
  [/bowl|feeder/i, "🥣"],
  [/health|care|medic/i, "💊"],
  [/bed|house|cage/i, "🛏️"],
  [/perch|nest|swing/i, "🪺"],
  [/ring/i, "💍"],
  [/heat/i, "🔥"],
  [/access/i, "✨"],
];
const emojiFor = (name) => (name ? (EMOJIS.find(([re]) => re.test(name)) || [])[1] || "🐾" : "🐾");

const priceOf = (p, mode) => (mode === "wholesale" ? p.price_wholesale : p.price_retail);

const formatPrice = (n) => (n == null ? "Ask price" : `Rs ${n.toLocaleString("en-PK")}`);

const saving = (p) =>
  p.price_retail && p.price_wholesale
    ? Math.round((1 - p.price_wholesale / p.price_retail) * 100)
    : 0;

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

// wa.me links need the number with digits only, without "+"
const whatsapp = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

const orderLink = (p, mode) => {
  const price = priceOf(p, mode);
  const line =
    price == null
      ? "Please share the price."
      : `${mode === "wholesale" ? "Wholesale" : "Retail"} price: ${formatPrice(price)} ${p.unit || ""}`.trim();
  return whatsapp(`Hello PetsFriendly! I want to order:\n${p.name}\n${line}`);
};

const imageAlt = (p) =>
  `${p.name} - ${p.category.toLowerCase()} for ${p.kind === "birds" ? "birds" : "pets"} in Lahore`;

const titleFor = (active, type) => {
  if (!active) {
    const subject = type === "birds" ? "Bird and pigeon" : type === "pets" ? "Pet" : SUBJECT;
    return `${subject} supplies in Lahore`;
  }
  const kind = type !== "all" ? type : MULTI ? null : KINDS[0];
  const named = /\b(bird|pigeon|parrot|finch|poultry|pet|cat|dog|rabbit)/i.test(active);
  return `${active}${kind && !named ? ` for ${kind}` : ""} in Lahore`;
};

const WRAP = "mx-auto max-w-7xl px-3 sm:px-6 lg:px-8"; // same width as the site header
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D00] focus-visible:ring-offset-2";
const SOFT =
  "bg-[#F0F3F7] transition-colors hover:bg-[#E6EBF1] outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D00]";

/* ---------- page ---------- */
export default function PetsView({ initialCategory = null, initialType = "all" }) {
  const startType = TYPES.some((t) => t.key === initialType) ? initialType : "all";
  const [type, setType] = useState(startType);
  const [active, setActive] = useState(
    categoriesFor(startType).some((c) => c.name === initialCategory) ? initialCategory : null,
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [mode, setMode] = useState(HAS_RETAIL ? "retail" : "wholesale");
  const [selected, setSelected] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [heroOk, setHeroOk] = useState(true);
  const [showSide, setShowSide] = useState(true);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const hideRef = useRef(null);
  const showRef = useRef(null);
  const mainRef = useRef(null);
  const dockRef = useRef(null);
  const resultsRef = useRef(null);

  const categories = useMemo(() => categoriesFor(type), [type]);

  // remember the visitor's choices (read after the page loads, so server and browser match)
  useEffect(() => {
    try {
      if (localStorage.getItem(SIDEBAR_KEY) === "0") setShowSide(false);
      const saved = Number(localStorage.getItem(COLS_KEY));
      if (COLUMN_CHOICES.includes(saved)) setCols(saved);
    } catch {}
  }, []);

  const remember = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };

  const toggleSide = () => {
    const next = !showSide;
    setShowSide(next);
    remember(SIDEBAR_KEY, next ? "1" : "0");
    requestAnimationFrame(() => (next ? hideRef : showRef).current?.focus({ preventScroll: true }));
  };

  const changeCols = (n) => {
    setCols(n);
    remember(COLS_KEY, n);
  };

  // measure the site header, so the search bar sticks exactly below it on every screen
  useEffect(() => {
    const main = mainRef.current;
    let bar = null;
    for (let el of document.querySelectorAll("header, nav")) {
      if (main.contains(el)) continue;
      while (el && el !== document.body && !bar) {
        if (["sticky", "fixed"].includes(getComputedStyle(el).position)) bar = el;
        el = el.parentElement;
      }
      if (bar) break;
    }
    const measure = () => main.style.setProperty("--dock", `${bar ? bar.offsetHeight : 0}px`);
    measure();
    if (!bar) return;
    const watch = new ResizeObserver(measure);
    watch.observe(bar);
    return () => watch.disconnect();
  }, []);

  // keep the address in step with the filters, so a filtered page can be shared
  useEffect(() => {
    const url = new URL(window.location.href);
    if (type !== "all") url.searchParams.set("type", type);
    else url.searchParams.delete("type");
    if (active) url.searchParams.set("category", active);
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
  }, [type, active]);

  // new filters: start from the first page, and bring the results back into view
  const filterKey = [type, active, query, sort].join("|");
  const lastKey = useRef(filterKey);
  useEffect(() => {
    if (lastKey.current === filterKey) return;
    lastKey.current = filterKey;
    setLimit(PAGE_SIZE);
    const line = resultsRef.current;
    const dock = dockRef.current;
    if (line && dock && line.getBoundingClientRect().top < dock.getBoundingClientRect().bottom)
      line.scrollIntoView({ block: "start" });
  }, [filterKey]);

  // close the filter panel on Escape or a tap outside it
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e) => e.key === "Escape" && setFiltersOpen(false);
    const onDown = (e) => !dockRef.current?.contains(e.target) && setFiltersOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [filtersOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((p) => type === "all" || p.kind === type)
      .filter((p) => !active || p.category === active)
      .filter(
        (p) =>
          !q ||
          [p.name, p.description, p.category].some((s) => (s || "").toLowerCase().includes(q)),
      )
      .sort(makeSorter(sort, mode));
  }, [type, active, query, sort, mode]);

  const shown = filtered.slice(0, limit);
  const left = filtered.length - shown.length;
  const changed = type !== "all" || active || query || sort !== "featured";
  const panelCount = (type !== "all" ? 1 : 0) + (sort !== "featured" ? 1 : 0);

  const changeType = (t) => {
    setType(t);
    setActive(null);
  };

  const resetAll = () => {
    setType("all");
    setActive(null);
    setQuery("");
    setSort("featured");
  };

  const categoryHref = (name) => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (name) params.set("category", name);
    return `?${params}`;
  };

  // real links for Google and "open in new tab", instant filter on a normal tap
  const pickCategory = (e, name) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setActive(name);
  };

  const gridClass =
    cols === 5
      ? "lg:grid-cols-4 lg:gap-3 xl:grid-cols-5"
      : cols === 4
        ? "lg:grid-cols-4 lg:gap-4"
        : "lg:grid-cols-3 lg:gap-5";

  return (
    <MotionConfig reducedMotion="user">
      <main className={`${font.className} min-h-screen bg-[#F4F7FA] text-[#0B2747]`} ref={mainRef}>
        {/* ---------- header picture ---------- */}
        <header className="relative isolate overflow-hidden rounded-b-[28px] bg-[#FBF3E8] sm:rounded-b-[40px] lg:aspect-[2048/522]">
          <div className="relative z-10 px-4 pb-2 pt-6 sm:pt-8 lg:absolute lg:inset-y-0 lg:left-[43.5%] lg:flex lg:w-[27.5%] lg:items-center lg:justify-center lg:p-0 lg:pb-[2.5%]">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative mx-auto w-full max-w-md rounded-3xl border border-white/80 bg-white/75 px-5 py-5 text-center shadow-[0_24px_60px_rgba(150,70,0,.2)] backdrop-blur-xl sm:px-7 sm:py-6 lg:max-w-none lg:px-4 lg:py-4 xl:px-7 xl:py-6"
            >
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E4] px-3 py-1 text-[12.5px] font-bold text-[#B84A00] lg:mb-1.5 xl:mb-2.5">
                <PinIcon />
                Bahria Town, Lahore
              </span>
              <h1 className="text-balance text-[31px] font-extrabold leading-[1.06] tracking-[-0.025em] sm:text-[40px] lg:text-[clamp(24px,2.5vw,50px)]">
                {titleFor(active, type)}
              </h1>
              {!active && (
                <p className="mx-auto mt-2.5 max-w-[42ch] text-balance text-[15px] font-medium leading-snug text-[#2B4058] sm:text-[16.5px] lg:mt-1.5 lg:text-[clamp(12px,0.98vw,18px)] xl:mt-2.5">
                  {INTRO}
                </p>
              )}
              <div className="mt-4 flex items-center justify-center gap-2 lg:mt-2.5 xl:mt-4">
                <a
                  href="#products"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF6D00] pl-5 pr-4 text-[15px] font-bold text-[#0B2747] shadow-[0_8px_20px_rgba(255,109,0,.35)] outline-none transition-colors hover:bg-[#10355C] hover:text-white focus-visible:ring-2 focus-visible:ring-[#10355C] focus-visible:ring-offset-2"
                >
                  Shop all products
                  <ArrowDownIcon />
                </a>
                <a
                  href={whatsapp("Hello PetsFriendly! I have a question.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ask on WhatsApp"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0B2747] px-4 text-[14.5px] font-semibold text-white outline-none transition-colors hover:bg-[#25D366] hover:text-[#0B2747] focus-visible:ring-2 focus-visible:ring-[#10355C] focus-visible:ring-offset-2"
                >
                  <WhatsAppIcon />
                  <span className="hidden min-[400px]:inline lg:hidden xl:inline">WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </div>

          <div className="relative -mt-4 aspect-[2/1] sm:aspect-[2048/522] sm:mt-2 lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto">
            {heroOk && (
              <Image
                src={HERO_IMAGE}
                alt="A dog, a cat, a rabbit and a guinea pig in the pet shop"
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 639px) 200vw, 100vw"
                onError={() => setHeroOk(false)}
                className="object-cover object-left lg:object-center"
              />
            )}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,#FBF3E8_0%,rgba(251,243,232,0)_40%)] lg:hidden" />
            <div className="absolute inset-0 hidden bg-[radial-gradient(32%_100%_at_57.2%_48%,rgba(251,243,232,.85)_30%,rgba(251,243,232,0)_100%)] lg:block" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FF6D00] mix-blend-multiply"
            style={{ opacity: HERO_LAYER }}
          />
        </header>

        {/* ---------- floating stats bar over the bottom of the header ---------- */}
        <div className={`${WRAP} relative z-20 -mt-7 sm:-mt-9`}>
          <ul className="grid grid-cols-2 gap-1 rounded-3xl bg-white p-1.5 shadow-[0_18px_50px_rgba(16,53,92,.14)] ring-1 ring-[#E8EDF3] sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#EDF1F5] sm:p-2.5">
            {STATS.map((s) => (
              <li key={s.label} className="flex items-center gap-3 p-2 sm:px-4 sm:py-1.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0E4] text-[#B84A00] sm:h-11 sm:w-11">
                  <Icon size={21}>{PROMISE_ICONS[s.icon]}</Icon>
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-extrabold leading-tight tracking-[-0.01em] sm:text-[19px]">
                    {s.big}
                  </span>
                  <span className="block truncate text-[12px] leading-snug text-[#52637A] sm:text-[13px]">
                    {s.label}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${WRAP} pb-14 pt-5 sm:pb-20 lg:pt-7`}>
          <div
            className={
              showSide ? "lg:grid lg:grid-cols-[244px_minmax(0,1fr)] lg:items-start lg:gap-x-7" : ""
            }
          >
            {/* ---------- categories ---------- */}
            <nav
              aria-label="Categories"
              className={`-mx-3 flex gap-2 overflow-x-auto px-3 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:h-0 ${
                showSide
                  ? "sm:flex-wrap lg:sticky lg:top-[calc(var(--dock,82px)+10px)] lg:mt-2.5 lg:max-h-[calc(100svh-var(--dock,82px)-22px)] lg:flex-col lg:flex-nowrap lg:gap-1 lg:overflow-y-auto lg:rounded-[28px] lg:bg-white lg:p-2.5 lg:shadow-[0_0_0_1px_#E8EDF3,0_12px_36px_rgba(16,53,92,.08)] lg:[scrollbar-width:thin]"
                  : "sm:flex-nowrap"
              }`}
            >
              {showSide && (
                <div className="relative mb-1 hidden items-center justify-between overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#0B2747,#1B4A7D)] py-3 pl-4 pr-2 text-white lg:flex">
                  <PawBig className="pointer-events-none absolute -right-3 -top-3 h-20 w-20 rotate-12 text-white/10" />
                  <div className="relative">
                    <h2 className="text-[16.5px] font-extrabold leading-tight tracking-[-0.01em]">
                      Categories
                    </h2>
                    <p className="text-[12px] text-white/70">{categories.length} to explore</p>
                  </div>
                  <button
                    ref={hideRef}
                    type="button"
                    onClick={toggleSide}
                    aria-label="Hide categories"
                    title="Hide categories"
                    className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/80 outline-none transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF6D00]"
                  >
                    <SidebarIcon />
                  </button>
                </div>
              )}
              <CategoryLink
                href={categoryHref(null)}
                on={!active}
                onClick={(e) => pickCategory(e, null)}
                label="All products"
                emoji="🐾"
                count={categories.reduce((n, c) => n + c.count, 0)}
                side={showSide}
              />
              {categories.map((c) => (
                <CategoryLink
                  key={c.name}
                  href={categoryHref(c.name)}
                  on={active === c.name}
                  onClick={(e) => pickCategory(e, c.name)}
                  label={c.name}
                  emoji={emojiFor(c.name)}
                  count={c.count}
                  side={showSide}
                />
              ))}
              {showSide && (
                <a
                  href={whatsapp("Hello PetsFriendly! I could not find a product.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 hidden rounded-2xl bg-[#FFF0E4] p-3.5 outline-none transition-colors hover:bg-[#FFE3CC] focus-visible:ring-2 focus-visible:ring-[#FF6D00] lg:block"
                >
                  <span className="block text-[14px] font-bold">Can’t find it?</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#B84A00]">
                    <WhatsAppIcon size={16} />
                    Ask us on WhatsApp
                  </span>
                </a>
              )}
            </nav>

            <div className="min-w-0">
              {/* ---------- search + filters ---------- */}
              <div
                ref={dockRef}
                className="sticky top-[var(--dock,82px)] z-30 -mx-3 bg-[#F4F7FA]/80 px-3 py-2.5 backdrop-blur-md sm:mx-0 sm:px-0"
              >
                <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/85 p-1.5 shadow-[0_8px_30px_rgba(16,53,92,.10)] backdrop-blur-xl sm:gap-2.5">
                  {!showSide && (
                    <button
                      ref={showRef}
                      type="button"
                      onClick={toggleSide}
                      className={`hidden h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 text-[14px] font-semibold lg:inline-flex ${SOFT}`}
                    >
                      <SidebarIcon />
                      Categories
                    </button>
                  )}

                  <label className="relative min-w-0 flex-1">
                    <span className="sr-only">Search products</span>
                    <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7B8F]" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search products"
                      className="h-11 w-full rounded-xl bg-[#F0F3F7] pl-10 pr-3 text-[16px] outline-none transition-[background-color,box-shadow] placeholder:text-[#6B7B8F] focus:bg-white focus:shadow-[0_0_0_2px_#FF6D00] sm:text-[15px]"
                    />
                  </label>

                  {HAS_RETAIL && (
                    <div className="hidden sm:block">
                      <Segment label="Price type" value={mode} onChange={setMode} options={MODES} />
                    </div>
                  )}

                  <button
                    type="button"
                    aria-expanded={filtersOpen}
                    aria-controls="filter-panel"
                    onClick={() => setFiltersOpen((o) => !o)}
                    className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-[14px] font-semibold sm:px-4 ${SOFT}`}
                  >
                    <FilterIcon />
                    Filters
                    {panelCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF6D00] px-1 text-[11px] font-bold text-[#0B2747]">
                        {panelCount}
                      </span>
                    )}
                    <ChevronDown
                      className={`hidden transition-transform sm:block ${filtersOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>

                <AnimatePresence>
                  {filtersOpen && (
                    <motion.div
                      id="filter-panel"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16 }}
                      className="absolute inset-x-3 top-full rounded-3xl border border-[#E3EAF1] bg-white p-4 shadow-[0_20px_50px_rgba(16,53,92,.18)] sm:left-auto sm:right-0 sm:w-[360px] sm:p-5"
                    >
                      {MULTI && (
                        <fieldset className="mb-5">
                          <legend className="mb-2 text-[13px] font-semibold text-[#52637A]">
                            Shop for
                          </legend>
                          <Segment
                            label="Shop for"
                            value={type}
                            onChange={changeType}
                            options={TYPES}
                            wide
                          />
                        </fieldset>
                      )}
                      {HAS_RETAIL && (
                        <fieldset className="mb-5 sm:hidden">
                          <legend className="mb-2 text-[13px] font-semibold text-[#52637A]">
                            Price type
                          </legend>
                          <Segment
                            label="Price type"
                            value={mode}
                            onChange={setMode}
                            options={MODES}
                            wide
                          />
                        </fieldset>
                      )}
                      <fieldset>
                        <legend className="mb-1 text-[13px] font-semibold text-[#52637A]">
                          Sort by
                        </legend>
                        {SORTS.map((s) => (
                          <label
                            key={s.key}
                            className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-medium"
                          >
                            <input
                              type="radio"
                              name="sort"
                              checked={sort === s.key}
                              onChange={() => setSort(s.key)}
                              className="h-[18px] w-[18px] accent-[#FF6D00]"
                            />
                            {s.label}
                          </label>
                        ))}
                      </fieldset>
                      <button
                        type="button"
                        onClick={() => setFiltersOpen(false)}
                        className={`mt-3 h-11 w-full cursor-pointer rounded-xl bg-[#10355C] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0B2747] ${FOCUS}`}
                      >
                        Show {filtered.length} {filtered.length === 1 ? "product" : "products"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ---------- results heading ---------- */}
              <div
                id="products"
                ref={resultsRef}
                aria-live="polite"
                className="mb-4 mt-2 flex min-h-6 scroll-mt-[calc(var(--dock,82px)+80px)] items-end justify-between gap-4 px-1 sm:px-0"
              >
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2.5 text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[28px]">
                    <span className="truncate">{active || "All products"}</span>
                    <span className="shrink-0 rounded-full bg-[#FFF0E4] px-2.5 py-0.5 text-[13px] font-bold tracking-normal text-[#B84A00]">
                      {filtered.length}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#52637A] sm:text-[14px]">
                    {query.trim() ? `Results for “${query.trim()}”` : "Browse the full range"}
                    {HAS_RETAIL ? `, ${mode} prices` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {changed && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className={`cursor-pointer rounded text-[13.5px] font-semibold text-[#B84A00] underline underline-offset-4 ${FOCUS}`}
                    >
                      Clear filters
                    </button>
                  )}
                  {/* how many products in a row (computer only, a phone always shows 2) */}
                  <div
                    role="group"
                    aria-label="Products per row"
                    className="hidden items-center gap-1 rounded-xl bg-[#E9EEF3] p-1 lg:flex"
                  >
                    {COLUMN_CHOICES.map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={cols === n}
                        aria-label={`${n} products per row`}
                        onClick={() => changeCols(n)}
                        className={`flex h-8 cursor-pointer items-center gap-2 rounded-lg px-3 text-[14px] font-bold transition-colors ${FOCUS} ${
                          cols === n
                            ? "bg-white text-[#0B2747] shadow-[0_1px_3px_rgba(16,53,92,.15)]"
                            : "text-[#52637A] hover:text-[#10355C]"
                        }`}
                      >
                        <ColumnsIcon n={n} />
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ---------- products ---------- */}
              {filtered.length === 0 ? (
                <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-[0_0_0_1px_#E8EDF3]">
                  <p className="text-[21px] font-bold">No products found</p>
                  <p className="mt-1.5 text-[14.5px] text-[#52637A]">
                    Try a shorter word, or ask us on WhatsApp if you need something specific.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={resetAll}
                      className={`h-11 cursor-pointer rounded-full bg-[#10355C] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0B2747] ${FOCUS}`}
                    >
                      Show all products
                    </button>
                    <a
                      href={whatsapp(
                        `Hello PetsFriendly! Do you have: ${query.trim() || "this product"}?`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex h-11 items-center gap-2 rounded-full border border-[#D9E2EC] px-5 text-[14.5px] font-semibold transition-colors hover:border-[#10355C] ${FOCUS}`}
                    >
                      <WhatsAppIcon />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {/* 2 per row on a phone, 3 on a tablet, 3 / 4 / 5 on a computer (the visitor chooses) */}
                  <ul className={`grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 ${gridClass}`}>
                    {shown.map((p, i) => (
                      <ProductCard
                        key={p.uid}
                        p={p}
                        mode={mode}
                        onOpen={setSelected}
                        eager={i < 4}
                        cols={cols}
                      />
                    ))}
                  </ul>

                  {left > 0 && (
                    <div className="mt-8 text-center sm:mt-10">
                      <button
                        type="button"
                        onClick={() => setLimit((l) => l + PAGE_SIZE)}
                        className={`h-12 cursor-pointer rounded-full border border-[#10355C] bg-white px-8 text-[15px] font-semibold text-[#10355C] transition-colors hover:bg-[#10355C] hover:text-white ${FOCUS}`}
                      >
                        Show {Math.min(PAGE_SIZE, left)} more
                      </button>
                      <p className="mt-2.5 text-[13px] text-[#52637A]">
                        {shown.length} of {filtered.length} shown
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ---------- about + bulk orders ---------- */}
          <div className="mt-14 grid gap-4 sm:mt-20 lg:grid-cols-[1.4fr_1fr]">
            <section className="relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#0B2747_0%,#10355C_55%,#1B4A7D_100%)] p-6 text-white sm:p-10">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-[#FF6D00]/25 blur-2xl"
              />
              <PawBig className="pointer-events-none absolute -bottom-10 -right-8 -z-10 h-60 w-60 -rotate-12 text-white/[.06]" />

              <h2 className="max-w-[20ch] text-balance text-[26px] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-[36px]">
                {SUBJECT} shop in Bahria Town, Lahore
              </h2>
              <p className="mt-4 max-w-[62ch] text-[14.5px] leading-relaxed text-white/80 sm:text-[15.5px]">
                {ABOUT_TEXT}
              </p>

              <ul className="mt-6 grid gap-2.5 sm:grid-cols-3">
                {[
                  { icon: "pin", label: "Find us", value: "Near Punjab Government Housing Society" },
                  { icon: "paw", label: "Run by", value: "Dr. Atiq" },
                  { icon: "tag", label: "Order as", value: "Retail or wholesale" },
                ].map((f) => (
                  <li
                    key={f.label}
                    className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 ring-1 ring-inset ring-white/10 backdrop-blur"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6D00] text-[#0B2747]">
                      <Icon size={20}>{PROMISE_ICONS[f.icon]}</Icon>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] text-white/65">{f.label}</span>
                      <span className="block text-[14px] font-bold leading-snug">{f.value}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <a
                  href={whatsapp("Hello PetsFriendly! I have a question.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#FF6D00] px-6 text-[15px] font-bold text-[#0B2747] shadow-[0_10px_24px_rgba(255,109,0,.35)] outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-white"
                >
                  <WhatsAppIcon />
                  Message Dr. Atiq
                </a>
                <a
                  href="#products"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-[15px] font-semibold ring-1 ring-inset ring-white/25 outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
                >
                  Browse products
                </a>
              </div>
            </section>

            <section className="relative isolate flex flex-col justify-center overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#FF8A3D_0%,#FF6D00_55%,#E65C00_100%)] p-6 sm:p-10">
              <PawBig className="pointer-events-none absolute -bottom-8 -right-6 -z-10 h-56 w-56 -rotate-12 text-white/20" />
              <span className="w-fit rounded-full bg-[#0B2747] px-3 py-1 text-[12.5px] font-bold text-white">
                Wholesale
              </span>
              <h2 className="mt-3 text-balance text-[24px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[30px]">
                {KIND === "pets" && !MULTI
                  ? "Stocking a pet shop or clinic?"
                  : "Stocking a pet shop, loft or farm?"}
              </h2>
              <p className="mt-3 max-w-[40ch] text-[14.5px] leading-relaxed sm:text-[15.5px]">
                Send your list on WhatsApp and we will reply with a bulk quote.
              </p>
              <ul className="mt-4 space-y-2 text-[14.5px] font-semibold">
                {["Wholesale rates on products", BULK_FOR, "Courier delivery across Pakistan"].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B2747] text-white">
                        <Icon size={14}>
                          <path d="m5 12.5 4.5 4.5L19 7.500" />
                        </Icon>
                      </span>
                      {t}
                    </li>
                  ),
                )}
              </ul>
              <a
                href={whatsapp(
                  `Hello PetsFriendly! I want a bulk quote for ${SUBJECT.toLowerCase()} supplies.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-[#0B2747] px-6 text-[15px] font-bold text-white outline-none transition-colors hover:bg-white hover:text-[#0B2747] focus-visible:ring-2 focus-visible:ring-white"
              >
                <WhatsAppIcon />
                Get a bulk quote
              </a>
            </section>
          </div>

          {/* ---------- promises ---------- */}
          <section
            aria-label="Why shop with us"
            className="mt-4 overflow-hidden rounded-3xl bg-[#10355C] text-white"
          >
            <ul className="grid grid-cols-1 gap-x-6 gap-y-5 p-6 min-[440px]:grid-cols-2 sm:p-9 lg:grid-cols-4">
              {PROMISES.map((item) => (
                <PromiseItem key={item.title} {...item} />
              ))}
            </ul>
          </section>
        </div>

        <AnimatePresence>
          {selected && (
            <QuickView
              key="quick-view"
              p={selected}
              mode={mode}
              onPick={setSelected}
              onClose={() => setSelected(null)}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}

/* ---------- promises ---------- */
function PromiseItem({ icon, title, text, chat }) {
  const inside = (
    <>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6D00] text-[#0B2747]">
        <Icon size={24}>{PROMISE_ICONS[icon]}</Icon>
      </span>
      <span>
        <span className="block text-[15.5px] font-bold leading-tight">{title}</span>
        <span className="mt-1 block text-[13.5px] leading-snug text-white/80">{text}</span>
      </span>
    </>
  );
  return (
    <li>
      {chat ? (
        <a
          href={whatsapp("Hello PetsFriendly! I need some guidance.")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3.5 rounded-2xl outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white"
        >
          {inside}
        </a>
      ) : (
        <div className="flex items-center gap-3.5">{inside}</div>
      )}
    </li>
  );
}

/* ---------- product card ---------- */
// cols: 3 = roomy, 4 = medium, 5 = compact (applies on a computer only)
function ProductCard({ p, mode, onOpen, eager, cols }) {
  const off = mode === "wholesale" ? saving(p) : 0;
  const big = cols === 3;
  const dense = cols === 5;

  return (
    <li
      className={`group relative flex min-w-0 flex-col rounded-3xl bg-white p-2 shadow-[0_0_0_1px_#E8EDF3] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_#FFD2AF,0_20px_44px_rgba(16,53,92,.14)] sm:p-2.5 ${dense ? "lg:p-2" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-inset ring-[#EDF1F5]">
        <ProductImage
          p={p}
          alt={imageAlt(p)}
          eager={eager}
          sizes={`(max-width: 767px) 50vw, (max-width: 1023px) 33vw, ${big ? "400px" : dense ? "220px" : "300px"}`}
          className="p-2 transition-transform duration-500 group-hover:scale-[1.06] sm:p-3"
        />
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-[#FF6D00] px-2.5 py-1 text-[11px] font-bold leading-none text-[#0B2747] sm:left-2.5 sm:top-2.5 sm:text-[12px]">
            Save {off}%
          </span>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-3 hidden justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:flex"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2747]/85 px-3.5 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur">
            <EyeIcon />
            Quick view
          </span>
        </span>
      </div>

      <div
        className={`flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2 ${big ? "lg:px-2.5 lg:pb-2" : ""} ${dense ? "lg:px-1 lg:pt-2.5" : ""}`}
      >
        <p className="truncate text-[12px] font-semibold text-[#B84A00] sm:text-[12.5px]">
          {p.category}
        </p>
        <h3
          className={`mt-0.5 min-h-[2.7em] text-[13.5px] font-semibold leading-[1.35] sm:text-[14.5px] ${big ? "lg:text-[16px]" : ""} ${dense ? "lg:text-[13px]" : ""}`}
        >
          <button
            type="button"
            onClick={() => onOpen(p)}
            className="line-clamp-2 w-full cursor-pointer text-left outline-none transition-colors after:absolute after:inset-0 after:rounded-[inherit] group-hover:text-[#10355C] focus-visible:underline"
          >
            {p.name}
          </button>
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <Price
                value={priceOf(p, mode)}
                className={`text-[18px] font-extrabold tracking-[-0.02em] text-[#10355C] sm:text-[20px] ${big ? "lg:text-[23px]" : ""} ${dense ? "lg:text-[17px]" : ""}`}
              />
              {off > 0 && (
                <s className="text-[12px] text-[#6B7B8F] sm:text-[13px]">
                  {formatPrice(p.price_retail)}
                </s>
              )}
            </p>
            {p.unit && (
              <p className="truncate text-[12px] text-[#6B7B8F] sm:text-[12.5px]">{p.unit}</p>
            )}
          </div>

          <a
            href={orderLink(p, mode)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Order ${p.name} on WhatsApp`}
            className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#FF6D00] text-[14px] font-bold text-[#0B2747] shadow-[0_6px_14px_rgba(255,109,0,.3)] transition-colors hover:bg-[#10355C] hover:text-white hover:shadow-none sm:w-auto sm:px-4 ${big ? "lg:h-11 lg:px-5 lg:text-[15px]" : ""} ${dense ? "lg:w-10 lg:px-0" : ""} ${FOCUS}`}
          >
            <WhatsAppIcon />
            <span className={`hidden sm:inline ${dense ? "lg:hidden" : ""}`}>Order</span>
          </a>
        </div>
      </div>
    </li>
  );
}

/* ---------- quick view ---------- */
function QuickView({ p, mode, onPick, onClose }) {
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  const scrollRef = useRef(null);
  const off = saving(p);

  useEffect(() => {
    const before = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    closeRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const items = boxRef.current?.querySelectorAll("a[href], button");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
      before?.focus?.({ preventScroll: true });
    };
    // runs once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [p]);

  const related = CATALOG.filter(
    (x) => x.kind === p.kind && x.category === p.category && x.uid !== p.uid,
  ).slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#031930]/60 backdrop-blur-sm"
      />
      <motion.div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label={p.name}
        initial={{ y: 48 }}
        animate={{ y: 0 }}
        exit={{ y: 32 }}
        transition={{ type: "spring", damping: 32, stiffness: 340 }}
        className="relative w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-[860px] sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`absolute right-3 top-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#F0F3F7] transition-colors hover:bg-[#E6EBF1] ${FOCUS}`}
        >
          <CloseIcon />
        </button>

        <div ref={scrollRef} className="grid max-h-[90svh] overflow-y-auto sm:grid-cols-2">
          <div className="relative h-[38svh] bg-[#F6F9FC] sm:h-auto sm:min-h-[440px]">
            <ProductImage
              p={p}
              alt={imageAlt(p)}
              eager
              sizes="(max-width: 639px) 100vw, 430px"
              className="p-6 mix-blend-multiply sm:p-10"
            />
          </div>

          <div className="flex flex-col p-5 sm:p-8 sm:pt-14">
            <p className="flex">
              <span className="rounded-full bg-[#FFF0E4] px-3 py-1 text-[13px] font-semibold text-[#B84A00]">
                {p.category}
              </span>
            </p>
            <h2 className="mt-2.5 text-balance text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[27px]">
              {p.name}
            </h2>
            {p.description && (
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#52637A]">{p.description}</p>
            )}

            <dl className={`mt-5 grid gap-2.5 ${HAS_RETAIL ? "grid-cols-2" : "grid-cols-1"}`}>
              {HAS_RETAIL && (
                <PriceBox label="Retail" value={p.price_retail} on={mode === "retail"} />
              )}
              <PriceBox
                label={off > 0 ? `Wholesale, save ${off}%` : "Wholesale"}
                value={p.price_wholesale}
                on={mode === "wholesale"}
              />
            </dl>
            {p.unit && <p className="mt-2 text-[13px] text-[#6B7B8F]">Prices are {p.unit}.</p>}

            <a
              href={orderLink(p, mode)}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-5 flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#FF6D00] text-[15px] font-bold text-[#0B2747] shadow-[0_8px_20px_rgba(255,109,0,.3)] transition-colors hover:bg-[#10355C] hover:text-white hover:shadow-none ${FOCUS}`}
            >
              <WhatsAppIcon />
              Order on WhatsApp
            </a>

            {related.length > 0 && (
              <div className="mt-6">
                <h3 className="text-[13.5px] font-semibold text-[#52637A]">
                  More in {p.category.toLowerCase()}
                </h3>
                <ul className="mt-2 grid grid-cols-4 gap-2">
                  {related.map((r) => (
                    <li key={r.uid}>
                      <button
                        type="button"
                        onClick={() => onPick(r)}
                        aria-label={r.name}
                        title={r.name}
                        className={`relative block aspect-square w-full cursor-pointer overflow-hidden rounded-2xl border border-[#E3EAF1] bg-[#F6F9FC] transition-colors hover:border-[#10355C] ${FOCUS}`}
                      >
                        <ProductImage
                          p={r}
                          alt=""
                          sizes="90px"
                          className="p-1.5 mix-blend-multiply"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- small pieces ---------- */
// "Rs" is set smaller than the number, so prices are quicker to scan
function Price({ value, className = "" }) {
  if (value == null) return <span className={className}>Ask price</span>;
  return (
    <span className={className}>
      <span className="mr-[3px] text-[0.6em] font-bold opacity-75">Rs</span>
      {value.toLocaleString("en-PK")}
    </span>
  );
}

function ProductImage({ p, alt, sizes, className = "", eager = false }) {
  const [broken, setBroken] = useState(null);
  if (!p.image || broken === p.image) {
    return (
      <span className="absolute inset-0 flex items-center justify-center text-[#B9CADB]">
        <PhotoIcon />
        <span className="sr-only">{alt}</span>
      </span>
    );
  }
  return (
    <Image
      src={`/${p.image}`}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      onError={() => setBroken(p.image)}
      className={`object-contain ${className}`}
    />
  );
}

// side = the sidebar is on. On a computer it is a list row with a picture bubble, elsewhere a pill.
function CategoryLink({ href, on, onClick, label, emoji, count, side }) {
  const pill = on
    ? "border-[#10355C] bg-[#10355C] text-white"
    : "border-[#D9E2EC] bg-white text-[#33475B] hover:border-[#10355C]";
  const row = on
    ? "lg:border-transparent lg:bg-[linear-gradient(90deg,#FF6D00,#FF8A3D)] lg:font-bold lg:text-[#0B2747] lg:shadow-[0_8px_18px_rgba(255,109,0,.28)]"
    : "lg:border-transparent lg:bg-transparent lg:font-medium lg:text-[#3D5066] lg:hover:bg-[#F4F7FA] lg:hover:text-[#0B2747]";
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={on ? "true" : undefined}
      className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors ${FOCUS} ${pill} ${
        side
          ? `lg:h-[46px] lg:justify-between lg:gap-2 lg:rounded-2xl lg:py-0 lg:pl-2 lg:pr-2.5 lg:text-[14px] lg:focus-visible:ring-inset lg:focus-visible:ring-offset-0 ${row}`
          : ""
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={`text-[15px] leading-none ${
            side
              ? `lg:flex lg:h-8 lg:w-8 lg:shrink-0 lg:items-center lg:justify-center lg:rounded-xl lg:text-[17px] ${on ? "lg:bg-white/85" : "lg:bg-[#F4F7FA]"}`
              : ""
          }`}
        >
          {emoji}
        </span>
        <span className={side ? "lg:truncate" : ""}>{label}</span>
      </span>
      <span
        className={`${on ? "text-white/75" : "font-medium text-[#6B7B8F]"} ${
          side
            ? `lg:rounded-full lg:px-2 lg:py-0.5 lg:text-[12.5px] ${on ? "lg:bg-[#0B2747] lg:font-bold lg:text-white" : "lg:bg-[#F0F3F7]"}`
            : ""
        }`}
      >
        {count}
      </span>
    </a>
  );
}

function PriceBox({ label, value, on }) {
  return (
    <div
      className={`rounded-2xl border p-3.5 ${on ? "border-[#10355C] bg-[#F0F6FC]" : "border-[#E3EAF1]"}`}
    >
      <dt className="text-[12.5px] font-medium text-[#52637A]">{label}</dt>
      <dd className="mt-0.5">
        <Price
          value={value}
          className="text-[21px] font-extrabold tracking-[-0.02em] text-[#10355C]"
        />
      </dd>
    </div>
  );
}

function Segment({ label, value, onChange, options, wide = false }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`h-11 rounded-xl bg-[#E9EEF3] p-1 ${wide ? "flex w-full" : "inline-flex"}`}
    >
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
          className={`cursor-pointer rounded-lg px-3.5 text-[14px] font-semibold transition-colors ${FOCUS} ${
            wide ? "flex-1" : ""
          } ${
            value === o.key
              ? "bg-white text-[#0B2747] shadow-[0_1px_3px_rgba(16,53,92,.15)]"
              : "text-[#52637A] hover:text-[#10355C]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- icons ---------- */
function Icon({ size = 18, className = "", children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

// big soft paw print used as decoration
const PawBig = ({ className = "" }) => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
    <ellipse cx="11" cy="28" rx="6" ry="8" />
    <ellipse cx="25" cy="14" rx="6" ry="8" />
    <ellipse cx="41" cy="14" rx="6" ry="8" />
    <ellipse cx="54" cy="28" rx="6" ry="8" />
    <path d="M32 30c-9 0-18 10-18 18 0 6 5 9 10 8 3-1 5-2 8-2s5 1 8 2c5 1 10-2 10-8 0-8-9-18-18-18Z" />
  </svg>
);

const PROMISE_ICONS = {
  shield: (
    <>
      <path d="M12 3 5 5.8V11c0 4.6 2.9 8 7 10 4.1-2 7-5.4 7-10V5.8L12 3Z" />
      <path d="m9 11.8 2.2 2.2 4-4.2" />
    </>
  ),
  truck: (
    <>
      <path d="M8.5 17.5H14V6H3v11.5h1.5M14 9.5h4l3 3.8v4.2h-1.5M15.5 17.5H14" />
      <circle cx="6.5" cy="17.5" r="2" />
      <circle cx="17.5" cy="17.5" r="2" />
    </>
  ),
  heart: (
    <path d="M12 20C7 16.2 3.5 13 3.5 9.2A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2.2C20.5 13 17 16.2 12 20Z" />
  ),
  phone: (
    <path d="M5 4h3.5l1.7 4.5-2.2 1.6a12 12 0 0 0 5.9 5.9l1.6-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.7 20 4 13.3 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />
  ),
  box: (
    <>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5M12 13v8" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8L3 12Z" />
      <circle cx="7.5" cy="8.5" r="1.2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  paw: (
    <>
      <circle cx="6" cy="11" r="1.8" />
      <circle cx="10" cy="6.5" r="1.8" />
      <circle cx="15" cy="6.5" r="1.8" />
      <circle cx="19" cy="11" r="1.8" />
      <path d="M12.500 12c-3 0-5.500 3-5.500 5.200 0 1.500 1.300 2.300 2.800 1.900.9-.3 1.700-.5 2.700-.5s1.800.2 2.700.5c1.500.4 2.800-.4 2.800-1.900C18 15 15.500 12 12.500 12Z" />
    </>
  ),
};

const PinIcon = (props) => (
  <Icon size={14} {...props}>
    {PROMISE_ICONS.pin}
  </Icon>
);

const SearchIcon = (props) => (
  <Icon {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);

const FilterIcon = (props) => (
  <Icon {...props}>
    <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <circle cx="16" cy="7" r="2.5" />
    <circle cx="8" cy="17" r="2.5" />
  </Icon>
);

const SidebarIcon = (props) => (
  <Icon {...props}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M9 4v16" />
  </Icon>
);

// n vertical lines, evenly spaced
const ColumnsIcon = ({ n }) => (
  <Icon size={16}>
    <path
      d={Array.from({ length: n }, (_, i) => `M${3 + (i * 18) / (n - 1)} 5v14`).join("")}
    />
  </Icon>
);

const ArrowDownIcon = (props) => (
  <Icon size={17} {...props}>
    <path d="M12 5v14m0 0 6-6m-6 6-6-6" />
  </Icon>
);

const EyeIcon = (props) => (
  <Icon size={15} {...props}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

const ChevronDown = (props) => (
  <Icon size={15} {...props}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

const CloseIcon = (props) => (
  <Icon {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);

const PhotoIcon = (props) => (
  <Icon size={36} {...props}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m4 18 5-4.5 3.5 3 3.5-4 4 4" />
  </Icon>
);

const WhatsAppIcon = (props) => (
  <Icon {...props}>
    <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5Z" />
    <path d="M9 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 1c-.2 1.2-1 2-2.2 2-3.5-.3-6.8-3.6-7.1-7.1 0-1.2.8-2 2-2.2l1 2L9 9.5Z" />
  </Icon>
);