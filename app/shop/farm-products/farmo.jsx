"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Figtree } from "next/font/google";
import farmora from "../../data/farmora.json";

const font = Figtree({ subsets: ["latin"], display: "swap" });

/* ---------- settings ---------- */
const WHATSAPP_NUMBER = "+923014288772";
const HERO_BG =
  "https://images.unsplash.com/photo-1500595046743-cd271d694d30?q=80&w=2070&auto=format&fit=crop";
const PAGE_SIZE = 60; // 60 divides evenly into rows of 2, 3, 4 and 5
const DEFAULT_COLS = 4; // products per row on a computer: 3, 4 or 5
const COLUMN_CHOICES = [3, 4, 5];
const SIDEBAR_KEY = "fm-sidebar";
const COLS_KEY = "fm-columns";

const PROMISES = [
  { icon: "shield", title: "Cash on Delivery", text: "Pay safely at your doorstep" },
  { icon: "truck", title: "Nationwide Shipping", text: "Courier delivery in 2-4 days" },
  { icon: "heart", title: "Genuine Farm Care", text: "Authentic tools for every farm" },
  { icon: "phone", title: "WhatsApp Helpline", text: "Quick help with sizing and use", chat: true },
];

/* ---------- data ---------- */
const CATALOG = farmora.map((p, order) => ({ ...p, uid: `fm-${p.id}`, order }));

const CATEGORIES = Object.values(
  CATALOG.reduce((acc, p) => {
    acc[p.category] ??= { name: p.category, count: 0 };
    acc[p.category].count += 1;
    return acc;
  }, {}),
);

const STATS = [
  { icon: "box", big: `${CATALOG.length}`, label: "Products" },
  { icon: "tag", big: `${CATEGORIES.length}`, label: "Categories" },
  { icon: "coin", big: "2", label: "Retail and wholesale prices" },
  { icon: "shield", big: "COD", label: "Pay at doorstep" },
];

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

// a small picture for each category (matched on the category name)
const EMOJIS = [
  [/tag|ear/i, "🏷️"],
  [/syringe|dose|drench|inject|vaccin/i, "💉"],
  [/hoof|trim/i, "🪚"],
  [/feed|bottle|nipple|trough|bucket|bowl/i, "🍼"],
  [/milk/i, "🥛"],
  [/rope|halter|lead/i, "🪢"],
  [/glove/i, "🧤"],
  [/castrat|emascul|clamp/i, "✂️"],
  [/thermo/i, "🌡️"],
  [/health|care|medic/i, "💊"],
  [/groom|brush|clip/i, "🪮"],
  [/goat|sheep/i, "🐑"],
  [/cattle|cow|buffalo/i, "🐄"],
];
const emojiFor = (name) => (name ? (EMOJIS.find(([re]) => re.test(name)) || [])[1] || "🐄" : "🐄");

/* ---------- helpers ---------- */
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

const whatsapp = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

const orderLink = (p, mode) =>
  whatsapp(
    `Hello PetsFriendly! I want to order:\n${p.name}\n${
      mode === "wholesale" ? "Wholesale" : "Retail"
    } price: ${formatPrice(priceOf(p, mode))} ${p.unit || ""}`.trim(),
  );

const imageAlt = (p) => `${p.name} - ${p.category.toLowerCase()} for livestock farms in Lahore`;

const WRAP = "mx-auto max-w-7xl px-3 sm:px-6 lg:px-8";
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#E28220] focus-visible:ring-offset-2";
const SOFT =
  "bg-[#F4F1EC] transition-colors hover:bg-[#EAE5DD] outline-none focus-visible:ring-2 focus-visible:ring-[#E28220]";

/* ---------- page ---------- */
export default function FamoraPage({ initialCategory = null }) {
  const [active, setActive] = useState(
    CATEGORIES.some((c) => c.name === initialCategory) ? initialCategory : null,
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [mode, setMode] = useState("retail");
  const [selected, setSelected] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showSide, setShowSide] = useState(true);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const hideRef = useRef(null);
  const showRef = useRef(null);
  const mainRef = useRef(null);
  const dockRef = useRef(null);
  const resultsRef = useRef(null);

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

  // keep the address in step with the category, so a filtered page can be shared
  useEffect(() => {
    const url = new URL(window.location.href);
    if (active) url.searchParams.set("category", active);
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
  }, [active]);

  // new filters: start from the first page, and bring the results back into view
  const filterKey = [active, query, sort].join("|");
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
    return CATALOG.filter((p) => !active || p.category === active)
      .filter(
        (p) =>
          !q ||
          [p.name, p.description, p.category].some((s) => (s || "").toLowerCase().includes(q)),
      )
      .sort(makeSorter(sort, mode));
  }, [active, query, sort, mode]);

  const shown = filtered.slice(0, limit);
  const left = filtered.length - shown.length;
  const changed = active || query || sort !== "featured";
  const panelCount = sort !== "featured" ? 1 : 0;

  const resetAll = () => {
    setActive(null);
    setQuery("");
    setSort("featured");
  };

  const categoryHref = (name) => (name ? `?${new URLSearchParams({ category: name })}` : "?");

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

  const topCategories = [...CATEGORIES].sort((a, b) => b.count - a.count).slice(0, 4);

  return (
    <MotionConfig reducedMotion="user">
      <main className={`${font.className} min-h-screen bg-[#F7F4EF] text-[#033C72]`} ref={mainRef}>
        {/* ---------- header ---------- */}
        <header className="relative isolate overflow-hidden rounded-b-[28px] bg-[#033C72] text-white sm:rounded-b-[40px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_BG})` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(2,42,82,.94)_0%,rgba(3,60,114,.78)_50%,rgba(3,60,114,.45)_100%)]"
          />
          <PawBig className="pointer-events-none absolute -bottom-16 right-[28%] -z-10 hidden h-72 w-72 -rotate-12 text-white/[.05] lg:block" />

          <div className={`${WRAP} grid items-center gap-8 pb-20 pt-12 sm:pb-24 sm:pt-16 lg:grid-cols-[1.25fr_1fr] lg:pb-28 lg:pt-20`}>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E28220]/50 bg-[#E28220]/20 px-3.5 py-1.5 text-[12.5px] font-semibold backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F7A64B]" />
                Famora livestock range
              </span>

              <h1 className="mt-5 max-w-[16ch] text-balance text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[48px] lg:text-[56px]">
                Tools your farm can rely on
              </h1>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-white/85 sm:text-[16.5px]">
                Tagging, feeding, dosing, hoof care and more. Every item has retail and wholesale
                pricing, so you can buy one or stock up.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a
                  href="#products"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#E28220] pl-6 pr-5 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(226,130,32,.4)] outline-none transition-colors hover:bg-white hover:text-[#033C72] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#033C72]"
                >
                  Shop all products
                  <ArrowDownIcon />
                </a>
                <a
                  href={whatsapp("Hello PetsFriendly! I have a question about Famora products.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-[15px] font-semibold ring-1 ring-inset ring-white/30 backdrop-blur outline-none transition-colors hover:bg-[#25D366] hover:text-[#033C72] hover:ring-transparent focus-visible:ring-2 focus-visible:ring-white"
                >
                  <WhatsAppIcon />
                  Ask on WhatsApp
                </a>
              </div>
            </motion.div>

            {/* popular categories: quick links to filter the list */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
              className="hidden rounded-[28px] border border-white/25 bg-white/12 p-4 shadow-[0_24px_60px_rgba(0,0,0,.25)] backdrop-blur-xl lg:block"
            >
              <p className="px-1.5 pb-2 text-[14px] font-bold">Popular categories</p>
              <ul className="grid grid-cols-2 gap-2.5">
                {topCategories.map((c) => (
                  <li key={c.name}>
                    <a
                      href={categoryHref(c.name)}
                      onClick={(e) => {
                        pickCategory(e, c.name);
                        document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="flex h-full items-center gap-3 rounded-2xl bg-white/90 p-3 text-[#033C72] outline-none transition-all hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-[#E28220]"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E0] text-[22px]"
                      >
                        {emojiFor(c.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 block text-[14px] font-bold leading-tight">
                          {c.name}
                        </span>
                        <span className="text-[12.5px] text-[#64748B]">{c.count} items</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </header>

        {/* ---------- floating stats bar over the bottom of the header ---------- */}
        <div className={`${WRAP} relative z-20 -mt-12 sm:-mt-14`}>
          <ul className="grid grid-cols-2 gap-1 rounded-3xl bg-white p-1.5 shadow-[0_18px_50px_rgba(3,60,114,.16)] ring-1 ring-[#E8E2D9] sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#EFEAE1] sm:p-2.5">
            {STATS.map((s) => (
              <li key={s.label} className="flex items-center gap-3 p-2 sm:px-4 sm:py-1.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0E0] text-[#C26A12] sm:h-11 sm:w-11">
                  <Icon size={21}>{ICONS[s.icon]}</Icon>
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-extrabold leading-tight tracking-[-0.01em] sm:text-[19px]">
                    {s.big}
                  </span>
                  <span className="block text-[12px] leading-snug text-[#64748B] sm:text-[13px]">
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
                  ? "sm:flex-wrap lg:sticky lg:top-[calc(var(--dock,82px)+10px)] lg:mt-2.5 lg:max-h-[calc(100svh-var(--dock,82px)-22px)] lg:flex-col lg:flex-nowrap lg:gap-1 lg:overflow-y-auto lg:rounded-[28px] lg:bg-white lg:p-2.5 lg:shadow-[0_0_0_1px_#E8E2D9,0_12px_36px_rgba(3,60,114,.08)] lg:[scrollbar-width:thin]"
                  : "sm:flex-nowrap"
              }`}
            >
              {showSide && (
                <div className="relative mb-1 hidden items-center justify-between overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#022A52,#0A5299)] py-3 pl-4 pr-2 text-white lg:flex">
                  <PawBig className="pointer-events-none absolute -right-3 -top-3 h-20 w-20 rotate-12 text-white/10" />
                  <div className="relative">
                    <h2 className="text-[16.5px] font-extrabold leading-tight tracking-[-0.01em]">
                      Categories
                    </h2>
                    <p className="text-[12px] text-white/70">{CATEGORIES.length} to explore</p>
                  </div>
                  <button
                    ref={hideRef}
                    type="button"
                    onClick={toggleSide}
                    aria-label="Hide categories"
                    title="Hide categories"
                    className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/80 outline-none transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E28220]"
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
                emoji="🐄"
                count={CATALOG.length}
                side={showSide}
              />
              {CATEGORIES.map((c) => (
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
                  href={whatsapp("Hello PetsFriendly! I could not find a Famora product.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 hidden rounded-2xl bg-[#FFF0E0] p-3.5 outline-none transition-colors hover:bg-[#FFE4C8] focus-visible:ring-2 focus-visible:ring-[#E28220] lg:block"
                >
                  <span className="block text-[14px] font-bold">Can’t find it?</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#C26A12]">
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
                className="sticky top-[var(--dock,82px)] z-30 -mx-3 bg-[#F7F4EF]/80 px-3 py-2.5 backdrop-blur-md sm:mx-0 sm:px-0"
              >
                <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/90 p-1.5 shadow-[0_8px_30px_rgba(3,60,114,.10)] backdrop-blur-xl sm:gap-2.5">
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
                    <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search syringes, tags, feeders..."
                      className="h-11 w-full rounded-xl bg-[#F4F1EC] pl-10 pr-3 text-[16px] outline-none transition-[background-color,box-shadow] placeholder:text-[#94A3B8] focus:bg-white focus:shadow-[0_0_0_2px_#E28220] sm:text-[15px]"
                    />
                  </label>

                  <div className="hidden sm:block">
                    <Segment label="Price type" value={mode} onChange={setMode} options={MODES} />
                  </div>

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
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E28220] px-1 text-[11px] font-bold text-white">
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
                      className="absolute inset-x-3 top-full rounded-3xl border border-[#E8E2D9] bg-white p-4 shadow-[0_20px_50px_rgba(3,60,114,.18)] sm:left-auto sm:right-0 sm:w-[360px] sm:p-5"
                    >
                      <fieldset className="mb-5 sm:hidden">
                        <legend className="mb-2 text-[13px] font-semibold text-[#64748B]">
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
                      <fieldset>
                        <legend className="mb-1 text-[13px] font-semibold text-[#64748B]">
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
                              className="h-[18px] w-[18px] accent-[#E28220]"
                            />
                            {s.label}
                          </label>
                        ))}
                      </fieldset>
                      <button
                        type="button"
                        onClick={() => setFiltersOpen(false)}
                        className={`mt-3 h-11 w-full cursor-pointer rounded-xl bg-[#033C72] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#022A52] ${FOCUS}`}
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
                    <span className="shrink-0 rounded-full bg-[#FFF0E0] px-2.5 py-0.5 text-[13px] font-bold tracking-normal text-[#C26A12]">
                      {filtered.length}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#64748B] sm:text-[14px]">
                    {query.trim() ? `Results for “${query.trim()}”` : "Browse the full range"},{" "}
                    {mode} prices
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {changed && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className={`cursor-pointer rounded text-[13.5px] font-semibold text-[#C26A12] underline underline-offset-4 ${FOCUS}`}
                    >
                      Clear filters
                    </button>
                  )}
                  <div
                    role="group"
                    aria-label="Products per row"
                    className="hidden items-center gap-1 rounded-xl bg-[#EAE5DD] p-1 lg:flex"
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
                            ? "bg-white text-[#033C72] shadow-[0_1px_3px_rgba(3,60,114,.15)]"
                            : "text-[#64748B] hover:text-[#033C72]"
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
                <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-[0_0_0_1px_#E8E2D9]">
                  <p className="text-[40px]" aria-hidden="true">
                    🐄
                  </p>
                  <p className="mt-2 text-[21px] font-bold">No products found</p>
                  <p className="mt-1.5 text-[14.5px] text-[#64748B]">
                    Try another word or category, or ask us on WhatsApp.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={resetAll}
                      className={`h-11 cursor-pointer rounded-full bg-[#033C72] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#022A52] ${FOCUS}`}
                    >
                      Show all products
                    </button>
                    <a
                      href={whatsapp(
                        `Hello PetsFriendly! Do you have: ${query.trim() || "this product"}?`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex h-11 items-center gap-2 rounded-full border border-[#E0D9CD] px-5 text-[14.5px] font-semibold transition-colors hover:border-[#033C72] ${FOCUS}`}
                    >
                      <WhatsAppIcon />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {/* 2 per row on a phone, 3 on a tablet, 3 / 4 / 5 on a computer */}
                  <ul className={`grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 ${gridClass}`}>
                    {shown.map((p, i) => (
                      <ProductCard
                        key={p.uid}
                        p={p}
                        mode={mode}
                        onOpen={setSelected}
                        onCategory={setActive}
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
                        className={`h-12 cursor-pointer rounded-full border border-[#033C72] bg-white px-8 text-[15px] font-semibold text-[#033C72] transition-colors hover:bg-[#033C72] hover:text-white ${FOCUS}`}
                      >
                        Show {Math.min(PAGE_SIZE, left)} more
                      </button>
                      <p className="mt-2.5 text-[13px] text-[#64748B]">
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
            <section className="relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#022A52_0%,#033C72_55%,#0A5299_100%)] p-6 text-white sm:p-10">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-[#E28220]/30 blur-2xl"
              />
              <PawBig className="pointer-events-none absolute -bottom-10 -right-8 -z-10 h-60 w-60 -rotate-12 text-white/[.06]" />

              <h2 className="max-w-[22ch] text-balance text-[26px] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-[36px]">
                Famora livestock tools in Bahria Town, Lahore
              </h2>
              <p className="mt-4 max-w-[62ch] text-[14.5px] leading-relaxed text-white/80 sm:text-[15.5px]">
                PetsFriendly, run by Dr. Atiq near Punjab Government Housing Society, stocks the
                Famora range for tagging, feeding, dosing and hoof care. Every item has retail and
                wholesale pricing, so farms, clinics and shops can buy one or stock up.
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
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E28220] text-white">
                      <Icon size={20}>{ICONS[f.icon]}</Icon>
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
                  href={whatsapp("Hello PetsFriendly! I have a question about Famora products.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#E28220] px-6 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(226,130,32,.4)] outline-none transition-colors hover:bg-white hover:text-[#033C72] focus-visible:ring-2 focus-visible:ring-white"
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

            <section className="relative isolate flex flex-col justify-center overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#F0A04B_0%,#E28220_55%,#C86E12_100%)] p-6 text-white sm:p-10">
              <PawBig className="pointer-events-none absolute -bottom-8 -right-6 -z-10 h-56 w-56 -rotate-12 text-white/20" />
              <span className="w-fit rounded-full bg-[#033C72] px-3 py-1 text-[12.5px] font-bold text-white">
                Wholesale
              </span>
              <h2 className="mt-3 text-balance text-[24px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[30px]">
                Buying for a whole farm?
              </h2>
              <p className="mt-3 max-w-[40ch] text-[14.5px] leading-relaxed text-white/90 sm:text-[15.5px]">
                Send us your list on WhatsApp and we will reply with a bulk quote.
              </p>
              <ul className="mt-4 space-y-2 text-[14.5px] font-semibold">
                {["Wholesale rates on every item", "Farms, clinics and shops", "Courier delivery across Pakistan"].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#033C72] text-white">
                        <Icon size={14}>
                          <path d="m5 12.5 4.5 4.5L19 7.5" />
                        </Icon>
                      </span>
                      {t}
                    </li>
                  ),
                )}
              </ul>
              <a
                href={whatsapp("Hello PetsFriendly! I want a bulk quote for Famora products.")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-[#033C72] px-6 text-[15px] font-bold text-white outline-none transition-colors hover:bg-white hover:text-[#033C72] focus-visible:ring-2 focus-visible:ring-white"
              >
                <WhatsAppIcon />
                Get a bulk quote
              </a>
            </section>
          </div>

          {/* ---------- promises ---------- */}
          <section
            aria-label="Why shop with us"
            className="mt-4 overflow-hidden rounded-3xl bg-[#033C72] text-white"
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
              onCategory={(c) => {
                setActive(c);
                setSelected(null);
              }}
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
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E28220] text-white">
        <Icon size={24}>{ICONS[icon]}</Icon>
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
function ProductCard({ p, mode, onOpen, onCategory, eager, cols }) {
  const off = mode === "wholesale" ? saving(p) : 0;
  const big = cols === 3;
  const dense = cols === 5;

  return (
    <li
      className={`group relative flex min-w-0 flex-col rounded-3xl bg-white p-2 shadow-[0_0_0_1px_#E8E2D9] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_#F4C48F,0_20px_44px_rgba(3,60,114,.14)] sm:p-2.5 ${dense ? "lg:p-2" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#FFF8EE_100%)] ring-1 ring-inset ring-[#F1EBE1]">
        <ProductImage
          p={p}
          alt={imageAlt(p)}
          eager={eager}
          sizes={`(max-width: 767px) 50vw, (max-width: 1023px) 33vw, ${big ? "400px" : dense ? "220px" : "300px"}`}
          className="p-2 transition-transform duration-500 group-hover:scale-[1.06] sm:p-3"
        />
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-[#E28220] px-2.5 py-1 text-[11px] font-bold leading-none text-white shadow-sm sm:left-2.5 sm:top-2.5 sm:text-[12px]">
            Save {off}%
          </span>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-3 hidden justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:flex"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#033C72]/90 px-3.5 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur">
            <EyeIcon />
            Quick view
          </span>
        </span>
      </div>

      <div
        className={`flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2 ${big ? "lg:px-2.5 lg:pb-2" : ""} ${dense ? "lg:px-1 lg:pt-2.5" : ""}`}
      >
        <button
          type="button"
          onClick={() => onCategory(p.category)}
          className="relative z-10 w-fit max-w-full cursor-pointer truncate rounded text-left text-[12px] font-semibold text-[#C26A12] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#E28220] sm:text-[12.5px]"
        >
          {p.category}
        </button>
        <h3
          className={`mt-0.5 text-[13.5px] font-semibold leading-[1.35] sm:text-[14.5px] ${big ? "lg:text-[16px]" : ""} ${dense ? "lg:text-[13px]" : ""}`}
        >
          <button
            type="button"
            onClick={() => onOpen(p)}
            className="line-clamp-2 min-h-[2.7em] w-full cursor-pointer text-left outline-none transition-colors after:absolute after:inset-0 after:rounded-[inherit] group-hover:text-[#0A5299] focus-visible:underline"
          >
            {p.name}
          </button>
        </h3>
        {big && p.description && (
          <p className="mt-1 hidden text-[13px] leading-snug text-[#64748B] lg:line-clamp-2">
            {p.description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <Price
                value={priceOf(p, mode)}
                className={`text-[18px] font-extrabold tracking-[-0.02em] text-[#033C72] sm:text-[20px] ${big ? "lg:text-[23px]" : ""} ${dense ? "lg:text-[17px]" : ""}`}
              />
              {off > 0 && (
                <s className="text-[12px] text-[#94A3B8] sm:text-[13px]">
                  {formatPrice(p.price_retail)}
                </s>
              )}
            </p>
            {p.unit && <p className="truncate text-[12px] text-[#94A3B8] sm:text-[12.5px]">{p.unit}</p>}
          </div>

          <a
            href={orderLink(p, mode)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Order ${p.name} on WhatsApp`}
            className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#E28220] text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(226,130,32,.35)] transition-colors hover:bg-[#25D366] hover:shadow-none sm:w-auto sm:px-4 ${big ? "lg:h-11 lg:px-5 lg:text-[15px]" : ""} ${dense ? "lg:w-10 lg:px-0" : ""} ${FOCUS}`}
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
function QuickView({ p, mode, onPick, onCategory, onClose }) {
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

  const related = CATALOG.filter((x) => x.category === p.category && x.uid !== p.uid).slice(0, 4);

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
        className="absolute inset-0 bg-[#022A52]/60 backdrop-blur-sm"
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
        className="relative w-full overflow-hidden rounded-t-3xl bg-white text-[#033C72] shadow-2xl sm:max-w-[860px] sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`absolute right-3 top-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#F4F1EC] transition-colors hover:bg-[#EAE5DD] ${FOCUS}`}
        >
          <CloseIcon />
        </button>

        <div ref={scrollRef} className="grid max-h-[90svh] overflow-y-auto sm:grid-cols-2">
          <div className="relative h-[38svh] bg-[#FFF9F2] sm:h-auto sm:min-h-[440px]">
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
              <span className="rounded-full bg-[#FFF0E0] px-3 py-1 text-[13px] font-semibold text-[#C26A12]">
                {p.category}
              </span>
            </p>
            <h2 className="mt-2.5 text-balance text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[27px]">
              {p.name}
            </h2>
            {p.description && (
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#64748B]">{p.description}</p>
            )}

            <dl className="mt-5 grid grid-cols-2 gap-2.5">
              <PriceBox label="Retail" value={p.price_retail} on={mode === "retail"} />
              <PriceBox
                label={off > 0 ? `Wholesale, save ${off}%` : "Wholesale"}
                value={p.price_wholesale}
                on={mode === "wholesale"}
              />
            </dl>
            {p.unit && <p className="mt-2 text-[13px] text-[#94A3B8]">Prices are {p.unit}.</p>}

            <a
              href={orderLink(p, mode)}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-5 flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(37,211,102,.3)] transition-colors hover:bg-[#1DA851] hover:shadow-none ${FOCUS}`}
            >
              <WhatsAppIcon />
              Order on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => onCategory(p.category)}
              className={`mt-2.5 h-11 cursor-pointer rounded-full border-[1.5px] border-[#033C72] px-5 text-[14px] font-semibold transition-colors hover:bg-[#033C72] hover:text-white ${FOCUS}`}
            >
              More {p.category}
            </button>

            {related.length > 0 && (
              <div className="mt-6">
                <h3 className="text-[13.5px] font-semibold text-[#64748B]">
                  Similar in {p.category.toLowerCase()}
                </h3>
                <ul className="mt-2 grid grid-cols-4 gap-2">
                  {related.map((r) => (
                    <li key={r.uid}>
                      <button
                        type="button"
                        onClick={() => onPick(r)}
                        aria-label={r.name}
                        title={r.name}
                        className={`relative block aspect-square w-full cursor-pointer overflow-hidden rounded-2xl border border-[#E8E2D9] bg-[#FFF9F2] transition-colors hover:border-[#E28220] ${FOCUS}`}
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
      <span className="absolute inset-0 flex items-center justify-center text-[#CBBFA9]">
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
    ? "border-[#033C72] bg-[#033C72] text-white"
    : "border-[#E0D9CD] bg-white text-[#334155] hover:border-[#E28220]";
  const row = on
    ? "lg:border-transparent lg:bg-[linear-gradient(90deg,#E28220,#F0A04B)] lg:font-bold lg:text-white lg:shadow-[0_8px_18px_rgba(226,130,32,.3)]"
    : "lg:border-transparent lg:bg-transparent lg:font-medium lg:text-[#3D5066] lg:hover:bg-[#F7F4EF] lg:hover:text-[#033C72]";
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
              ? `lg:flex lg:h-8 lg:w-8 lg:shrink-0 lg:items-center lg:justify-center lg:rounded-xl lg:text-[17px] ${on ? "lg:bg-white/90" : "lg:bg-[#F7F4EF]"}`
              : ""
          }`}
        >
          {emoji}
        </span>
        <span className={side ? "lg:truncate" : ""}>{label}</span>
      </span>
      <span
        className={`${on ? "text-white/75" : "font-medium text-[#64748B]"} ${
          side
            ? `lg:rounded-full lg:px-2 lg:py-0.5 lg:text-[12.5px] ${on ? "lg:bg-[#033C72] lg:font-bold lg:text-white" : "lg:bg-[#F4F1EC]"}`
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
      className={`rounded-2xl border p-3.5 ${on ? "border-[#E28220] bg-[#FFF8EF]" : "border-[#EFEAE1]"}`}
    >
      <dt className="text-[12.5px] font-medium text-[#64748B]">{label}</dt>
      <dd className="mt-0.5">
        <Price value={value} className="text-[21px] font-extrabold tracking-[-0.02em] text-[#033C72]" />
      </dd>
    </div>
  );
}

function Segment({ label, value, onChange, options, wide = false }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`h-11 rounded-xl bg-[#EAE5DD] p-1 ${wide ? "flex w-full" : "inline-flex"}`}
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
              ? "bg-white text-[#033C72] shadow-[0_1px_3px_rgba(3,60,114,.15)]"
              : "text-[#64748B] hover:text-[#033C72]"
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

const PawBig = ({ className = "" }) => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
    <ellipse cx="11" cy="28" rx="6" ry="8" />
    <ellipse cx="25" cy="14" rx="6" ry="8" />
    <ellipse cx="41" cy="14" rx="6" ry="8" />
    <ellipse cx="54" cy="28" rx="6" ry="8" />
    <path d="M32 30c-9 0-18 10-18 18 0 6 5 9 10 8 3-1 5-2 8-2s5 1 8 2c5 1 10-2 10-8 0-8-9-18-18-18Z" />
  </svg>
);

const ICONS = {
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
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M14.5 9.2c-.6-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.100 2-2.500 2c-1 0-1.900-.4-2.500-1.200M12 6.500V8m0 8v1.500" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  paw: (
    <>
      <circle cx="6" cy="11" r="1.8" />
      <circle cx="10" cy="6.5" r="1.8" />
      <circle cx="15" cy="6.5" r="1.8" />
      <circle cx="19" cy="11" r="1.8" />
      <path d="M12.5 12c-3 0-5.5 3-5.5 5.2 0 1.5 1.3 2.3 2.8 1.9.9-.3 1.7-.5 2.7-.5s1.8.2 2.7.5c1.5.4 2.8-.4 2.8-1.9C18 15 15.5 12 12.5 12Z" />
    </>
  ),
};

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

const ColumnsIcon = ({ n }) => (
  <Icon size={16}>
    <path d={Array.from({ length: n }, (_, i) => `M${3 + (i * 18) / (n - 1)} 5v14`).join("")} />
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