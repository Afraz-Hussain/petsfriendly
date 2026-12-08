"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import farmora from "../../data/farmora.json";

const WHATSAPP_NUMBER = "+923014288772";

const CATEGORIES = Object.values(
  farmora.reduce((acc, p) => {
    acc[p.category] ??= { name: p.category, count: 0 };
    acc[p.category].count += 1;
    return acc;
  }, {})
);

const SORTS = {
  featured: { label: "Featured", fn: (a, b) => a.id - b.id },
  "price-asc": { label: "Price: low to high", fn: (a, b) => a.price_retail - b.price_retail },
  "price-desc": { label: "Price: high to low", fn: (a, b) => b.price_retail - a.price_retail },
  name: { label: "Name: A to Z", fn: (a, b) => a.name.localeCompare(b.name) },
};

const formatPrice = (n) => `Rs ${n.toLocaleString("en-PK")}`;

const orderLink = (p, mode) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello PetsFriendly! I want to order:\n${p.name}\n${
      mode === "wholesale" ? "Wholesale" : "Retail"
    } price: ${formatPrice(mode === "wholesale" ? p.price_wholesale : p.price_retail)} ${p.unit}`
  )}`;

export default function FamoraPage({ initialCategory = null }) {
  const [active, setActive] = useState(
    CATEGORIES.some((c) => c.name === initialCategory) ? initialCategory : null
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [mode, setMode] = useState("retail");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (active) url.searchParams.set("category", active);
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
  }, [active]);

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

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return farmora
      .filter((p) => !active || p.category === active)
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .sort(SORTS[sort].fn);
  }, [active, query, sort]);

  const price = (p) => (mode === "wholesale" ? p.price_wholesale : p.price_retail);
  const saving = (p) => Math.round((1 - p.price_wholesale / p.price_retail) * 100);

  const resetAll = () => {
    setActive(null);
    setQuery("");
    setSort("featured");
  };

  return (
    <main className="bg-[#F7F4EF] min-h-screen">
      <section className="relative overflow-hidden text-white">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1500595046743-cd271d694d30?q=80&w=2070&auto=format&fit=crop)",
          }}
        />
        <div className="absolute inset-0 bg-[#033C72]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#033C72]/80 via-[#033C72]/35 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-28 sm:pt-24 sm:pb-32">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E28220]/20 border border-[#E28220]/40 px-3.5 py-1.5 text-[11px] sm:text-[12px] font-semibold tracking-wide backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E28220] animate-pulse" />
            Famora livestock range
          </div>

          <h1 className="mt-5 max-w-2xl text-[32px] sm:text-[44px] lg:text-[52px] font-extrabold leading-[1.08] tracking-tight drop-shadow-lg">
            Tools your farm{" "}
            <span className="relative whitespace-nowrap text-[#F7A64B]">
              can rely on
              <svg
                aria-hidden="true"
                viewBox="0 0 220 12"
                className="absolute left-0 -bottom-1.5 w-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 9c60-7 150-7 216 0"
                  stroke="#E28220"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[14px] sm:text-[16px] text-white/90 leading-relaxed drop-shadow">
            Tagging, feeding, dosing, hoof care and more. Every item has retail
            and wholesale pricing — buy one or stock up.
          </p>

          <dl className="mt-8 grid grid-cols-3 max-w-sm sm:max-w-md gap-2.5 sm:gap-3">
            {[
              [farmora.length, "Products"],
              [CATEGORIES.length, "Categories"],
              ["2", "Price tiers"],
            ].map(([n, label]) => (
              <div
                key={label}
                className="rounded-2xl bg-white/15 border border-white/25 px-3 py-3 sm:px-4 backdrop-blur-md"
              >
                <dt className="sr-only">{label}</dt>
                <dd className="text-[20px] sm:text-[24px] font-extrabold leading-none">{n}</dd>
                <dd className="mt-1 text-[10px] sm:text-[11.5px] text-white/75 font-medium">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 relative z-10">
        <div className="rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(3,60,114,0.14)] border border-[#E8E2D9] p-3.5 sm:p-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <label className="relative flex-1">
                <span className="sr-only">Search products</span>
                <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search syringes, tags, feeders..."
                  className="w-full rounded-full bg-[#F4F1EC] border border-transparent pl-10 pr-4 py-2.5 sm:py-3 text-[13.5px] sm:text-[14px] text-[#033C72] placeholder:text-[#94A3B8] outline-none focus:bg-white focus:border-[#E28220] focus:ring-4 focus:ring-[#E28220]/15 transition"
                />
              </label>

              <div className="flex gap-2.5">
                <div
                  role="radiogroup"
                  aria-label="Price type"
                  className="relative grid grid-cols-2 rounded-full bg-[#F4F1EC] p-1 shrink-0"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-[#033C72] transition-transform duration-300 ease-out ${
                      mode === "wholesale" ? "translate-x-[calc(100%+0px)]" : "translate-x-0"
                    } left-1`}
                  />
                  {["retail", "wholesale"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={mode === m}
                      onClick={() => setMode(m)}
                      className={`relative z-10 px-3.5 sm:px-4 py-1.5 sm:py-2 text-[12.5px] sm:text-[13px] font-semibold capitalize rounded-full transition-colors ${
                        mode === m ? "text-white" : "text-[#64748B] hover:text-[#033C72]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <label className="relative flex-1 sm:flex-none min-w-[140px]">
                  <span className="sr-only">Sort products</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="w-full appearance-none rounded-full bg-[#F4F1EC] border border-transparent pl-3.5 pr-9 py-2.5 sm:py-3 text-[12.5px] sm:text-[13px] font-semibold text-[#033C72] outline-none focus:border-[#E28220] cursor-pointer"
                  >
                    {Object.entries(SORTS).map(([key, s]) => (
                      <option key={key} value={key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                </label>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-1 px-1 pb-0.5">
              {CATEGORIES.map((c) => (
                <Chip
                  key={c.name}
                  active={active === c.name}
                  onClick={() => setActive(active === c.name ? null : c.name)}
                  count={c.count}
                >
                  {c.name}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 sm:pb-20">
        <div className="flex items-end justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <h2 className="text-[20px] sm:text-[26px] font-bold text-[#033C72]">
              {active ?? "All products"}
            </h2>
            <p className="text-[12.5px] sm:text-[13.5px] text-[#64748B] mt-0.5" aria-live="polite">
              Showing {list.length} {list.length === 1 ? "item" : "items"}
              {query && <> for “{query}”</>}
              {" · "}
              <span className="font-semibold text-[#E28220] capitalize">{mode} prices</span>
            </p>
          </div>
          {(active || query || sort !== "featured") && (
            <button
              type="button"
              onClick={resetAll}
              className="shrink-0 text-[12.5px] sm:text-[13px] font-semibold text-[#033C72] underline underline-offset-4 decoration-[#E28220]/50 hover:decoration-[#E28220]"
            >
              Clear filters
            </button>
          )}
        </div>

        {list.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-[#E5DFD4] bg-white py-14 sm:py-16 text-center">
            <p className="text-[36px] sm:text-[40px]" aria-hidden="true">
              🐄
            </p>
            <p className="mt-3 text-[16px] sm:text-[17px] font-semibold text-[#033C72]">
              No products found
            </p>
            <p className="mt-1 text-[13px] sm:text-[13.5px] text-[#64748B]">
              Try another word or category.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 rounded-full bg-[#E28220] px-6 py-2.5 text-[13px] sm:text-[13.5px] font-semibold text-white hover:bg-[#033C72] transition-colors"
            >
              Show all products
            </button>
          </div>
        ) : (
          <ul
            key={`${active}-${sort}-${mode}`}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {list.map((p, i) => (
              <li
                key={p.id}
                className="famora-card group relative flex flex-col rounded-2xl sm:rounded-[22px] bg-white border border-[#EDE7DE] overflow-hidden hover:-translate-y-1.5 hover:border-[#E28220]/40 hover:shadow-[0_20px_40px_rgba(3,60,114,0.12)] transition-all duration-300"
                style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}
              >
                <button
                  type="button"
                  onClick={() => setSelected(p)}
                  aria-label={`Quick view: ${p.name}`}
                  className="relative aspect-[4/3] bg-[#FFF9F2] overflow-hidden"
                >
                  <div className="absolute inset-3 sm:inset-4 rounded-xl bg-white shadow-sm border border-[#F3EDE4] overflow-hidden">
                    <Image
                      src={`/${p.image}`}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-contain p-2 sm:p-3 group-hover:scale-[1.05] transition-transform duration-500"
                    />
                  </div>
                  {mode === "wholesale" && saving(p) > 0 && (
                    <span className="absolute top-2 left-2 rounded-full bg-[#E28220] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-white shadow">
                      Save {saving(p)}%
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 rounded-full bg-[#033C72]/90 backdrop-blur px-2.5 py-1 text-[10.5px] sm:text-[11.5px] font-semibold text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-sm">
                    Quick view
                  </span>
                </button>

                <div className="flex flex-col flex-1 p-3 sm:p-4">
                  <button
                    type="button"
                    onClick={() => setActive(p.category)}
                    className="self-start text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-[#E28220] hover:underline"
                  >
                    {p.category}
                  </button>
                  <h3 className="mt-1 text-[13px] sm:text-[15px] font-semibold text-[#033C72] leading-snug line-clamp-2">
                    {p.name}
                  </h3>
                  <p className="hidden sm:block mt-1 text-[12.5px] text-[#64748B] line-clamp-2">
                    {p.description}
                  </p>

                  <div className="mt-auto pt-3 sm:pt-4 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[15px] sm:text-[18px] font-extrabold text-[#033C72] leading-none">
                        {formatPrice(price(p))}
                      </p>
                      <p className="mt-0.5 text-[10.5px] sm:text-[11px] text-[#94A3B8]">{p.unit}</p>
                    </div>
                    <a
                      href={orderLink(p, mode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Order ${p.name} on WhatsApp`}
                      className="shrink-0 flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFF0E0] text-[#E28220] hover:bg-[#25D366] hover:text-white hover:scale-110 transition-all duration-300"
                    >
                      <WhatsAppIcon />
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 sm:mt-16 relative overflow-hidden rounded-2xl sm:rounded-[28px] bg-gradient-to-r from-[#E28220] to-[#F0A04B] p-6 sm:p-10 text-white">
          <div aria-hidden="true" className="absolute -right-10 -bottom-16 w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-white/15" />
          <div aria-hidden="true" className="absolute right-16 -top-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white/10" />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">
            <div>
              <p className="text-[20px] sm:text-[26px] font-extrabold leading-tight">
                Buying for a whole farm?
              </p>
              <p className="mt-1.5 text-[13px] sm:text-[14px] text-white/85 max-w-md">
                Send us your list on WhatsApp and we will reply with a bulk quote.
              </p>
            </div>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Hello PetsFriendly! I want a bulk quote for Famora products."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 sm:px-6 py-3 sm:py-3.5 text-[13.5px] sm:text-[14px] font-bold text-[#033C72] hover:bg-[#033C72] hover:text-white transition-colors duration-300"
            >
              <WhatsAppIcon />
              Get a bulk quote
            </a>
          </div>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-5">
          <div
            aria-hidden="true"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-[#033C72]/55 backdrop-blur-sm famora-fade"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            className="famora-pop relative w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-[24px] sm:rounded-[28px] bg-white shadow-2xl grid sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close"
              className="absolute top-3.5 right-3.5 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-white/95 text-[#033C72] hover:bg-[#FFF0E0] hover:text-[#E28220] shadow"
            >
              <CloseIcon />
            </button>

            <div className="relative aspect-square sm:aspect-auto sm:min-h-[420px] bg-[#FFF9F2] p-5 sm:p-8">
              <div className="relative w-full h-full rounded-2xl bg-white border border-[#F0EBE3] shadow-sm overflow-hidden">
                <Image
                  src={`/${selected.image}`}
                  alt={selected.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 400px"
                  className="object-contain p-6 sm:p-8"
                />
              </div>
            </div>

            <div className="p-5 sm:p-8 flex flex-col">
              <p className="text-[11px] sm:text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#E28220]">
                {selected.category}
              </p>
              <h3 className="mt-1.5 text-[20px] sm:text-[26px] font-extrabold text-[#033C72] leading-tight">
                {selected.name}
              </h3>
              <p className="mt-2.5 text-[13.5px] sm:text-[14px] text-[#64748B] leading-relaxed">
                {selected.description}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
                <div
                  className={`rounded-2xl border p-3.5 sm:p-4 ${
                    mode === "retail" ? "border-[#E28220] bg-[#FFF8EF]" : "border-[#F0EBE3]"
                  }`}
                >
                  <p className="text-[11px] font-semibold text-[#94A3B8]">Retail</p>
                  <p className="mt-1 text-[18px] sm:text-[20px] font-extrabold text-[#033C72]">
                    {formatPrice(selected.price_retail)}
                  </p>
                </div>
                <div
                  className={`rounded-2xl border p-3.5 sm:p-4 ${
                    mode === "wholesale" ? "border-[#E28220] bg-[#FFF8EF]" : "border-[#F0EBE3]"
                  }`}
                >
                  <p className="text-[11px] font-semibold text-[#94A3B8]">Wholesale</p>
                  <p className="mt-1 text-[18px] sm:text-[20px] font-extrabold text-[#033C72]">
                    {formatPrice(selected.price_wholesale)}
                  </p>
                  {saving(selected) > 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-[#E28220]">
                      Save {saving(selected)}%
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-2 text-[11.5px] sm:text-[12px] text-[#94A3B8]">
                Prices are {selected.unit}.
              </p>

              <div className="mt-auto pt-6 space-y-2.5">
                <a
                  href={orderLink(selected, mode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full rounded-full bg-[#25D366] px-5 py-3.5 text-[13.5px] sm:text-[14px] font-bold text-white hover:bg-[#1DA851] transition-colors"
                >
                  <WhatsAppIcon />
                  Order on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setActive(selected.category);
                    setSelected(null);
                  }}
                  className="w-full rounded-full border-[1.5px] border-[#033C72] px-5 py-3 text-[13px] sm:text-[13.5px] font-semibold text-[#033C72] hover:bg-[#033C72] hover:text-white transition-colors"
                >
                  More {selected.category}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .famora-card { animation: famoraUp .45s cubic-bezier(.2,.7,.2,1) both; }
        @keyframes famoraUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .famora-fade { animation: famoraFade .2s ease both; }
        @keyframes famoraFade { from { opacity: 0; } }
        .famora-pop { animation: famoraPop .3s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes famoraPop { from { opacity: 0; transform: translateY(24px) scale(.98); } }
        .scrollbar-none { scrollbar-width: none; }
        .scrollbar-none::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .famora-card, .famora-fade, .famora-pop { animation: none; }
        }
      `}</style>
    </main>
  );
}

function Chip({ active, onClick, count, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full pl-3.5 pr-1.5 py-1.5 text-[12px] sm:text-[13px] font-semibold border transition-all duration-200 ${
        active
          ? "bg-[#033C72] border-[#033C72] text-white shadow-[0_6px_16px_rgba(3,60,114,0.25)]"
          : "bg-white border-[#E5DFD4] text-[#334155] hover:border-[#E28220] hover:text-[#E28220]"
      }`}
    >
      {children}
      <span
        className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-[10.5px] sm:text-[11px] font-bold text-center ${
          active ? "bg-[#E28220] text-white" : "bg-[#F4F1EC] text-[#64748B]"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function SearchIcon({ className = "" }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ChevronDown({ className = "" }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5Z" />
      <path d="M9 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 1c-.2 1.2-1 2-2.2 2-3.5-.3-6.8-3.6-7.1-7.1 0-1.2.8-2 2-2.2l1 2L9 9.5Z" />
    </svg>
  );
}