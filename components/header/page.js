"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";

const WHATSAPP_NUMBER = "923014288772"; // country code + number, no + or spaces
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hello PetsFriendly! I would like to know more about your products."
)}`;

// Main nav links (Shop opens the photo menu)
const navLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Shop", href: "/shop", mega: true },
  { name: "Boarding", href: "/boarding" },
  { name: "Our Packages", href: "/packages" },
  { name: "Booking", href: "/booking" },
];

// Shop categories
// image    : from public/imgs or a full URL (keep ?auto=compress&w=700 on Pexels links, it makes them load fast)
// position : which part of the photo to keep in view ("left/right% top/bottom%")
const pexels = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=700`;

const shopCategories = [
  { name: "Cat Food", hint: "Royal Canin, Whiskas, Reflex", href: "/shop/catfood", image: pexels(20635786), position: "50% 55%" },
  { name: "Dog Food", hint: "Royal Canin, Procan, Reflex", href: "/shop/dogfood", image: pexels(27175967), position: "50% 55%" },
  { name: "Pets Cages", hint: "Cages for your pets", href: "/shop/cage", image: pexels(2888319), position: "50% 55%" },
  { name: "Birds and Animals", hint: "See all birds and animals", href: "/shop/pets-products", image: "/imgs/banner01.avif", position: "53% 70%" },
  {
    name: "Eggs & Chicks",
    hint: "See all eggs and chicks",
    href: "/eggs",
    image: "https://images.unsplash.com/photo-1546272989-40c92939c6c2?auto=format&fit=crop&w=700&q=75",
    position: "50% 55%",
  },
  { name: "Famora", hint: "Applicators and tag pens", href: "/shop/farm-products", image: pexels(20501941), position: "50% 20%" },
];

const FOCUS =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-[#E28220] focus-visible:ring-offset-2";
const ORANGE = `inline-flex items-center justify-center gap-2 rounded-full bg-[#E28220] font-bold text-[#06284c] transition-colors duration-300 ${FOCUS}`;

export default function Header() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loadPhotos, setLoadPhotos] = useState(false); // photos load on first use, not on page load
  const closeTimer = useRef(null);
  const openButton = useRef(null);
  const closeButton = useRef(null);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname?.startsWith(`${href}/`);

  const openShop = () => {
    clearTimeout(closeTimer.current);
    setLoadPhotos(true);
    setShopOpen(true);
  };
  const closeShop = (delay = 0) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setShopOpen(false), delay);
  };
  const closeDrawer = () => setDrawerOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setShopOpen(false);
      setDrawerOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      clearTimeout(closeTimer.current);
    };
  }, []);

  // While the phone menu is open the page behind it does not scroll
  useEffect(() => {
    if (!drawerOpen) return;
    const opener = openButton.current;
    document.body.style.overflow = "hidden";
    const focus = setTimeout(() => closeButton.current?.focus({ preventScroll: true }), 80);
    return () => {
      clearTimeout(focus);
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Thin line on top; it scrolls away */}
      <div className="bg-[#033C72] text-white">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-6 px-5 text-[13px] sm:justify-between lg:px-8">
          <p className="hidden sm:block">Pet food, cages, birds and farm supplies in Lahore</p>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 rounded-full font-semibold hover:text-[#FFC58A] ${FOCUS}`}
          >
            <WhatsAppIcon size={16} /> Order on WhatsApp: 0301 4288772
          </a>
        </div>
      </div>

      <header
        onMouseEnter={() => setLoadPhotos(true)}
        className={`sticky top-0 z-50 w-full bg-white transition-shadow duration-300 ${
          scrolled && !shopOpen ? "shadow-[0_8px_30px_-8px_rgba(3,60,114,0.22)]" : "shadow-[0_1px_0_#ECE6DC]"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 transition-[height] duration-300 motion-reduce:transition-none lg:px-8 ${
            scrolled ? "h-[66px]" : "h-[74px] lg:h-[86px]"
          }`}
        >
          <Link href="/" aria-label="PetsFriendly homepage" className={`shrink-0 rounded-lg ${FOCUS}`}>
            <Image
              src="/imgs/logo1.png"
              alt="PetsFriendly - Pet and Veterinary Products"
              width={500}
              height={230}
              priority
              className={`h-auto object-contain transition-[width] duration-300 motion-reduce:transition-none ${
                scrolled ? "w-[125px]" : "w-[135px] lg:w-[165px]"
              }`}
            />
          </Link>

          {/* Computer menu */}
          <nav aria-label="Main navigation" className="hidden h-full items-center lg:flex xl:gap-1.5">
            {navLinks.map((link) => {
              const on = isActive(link.href) || (link.mega && shopOpen);
              const item = (
                <Link
                  key={link.name}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  {...(link.mega && {
                    "aria-expanded": shopOpen,
                    "aria-controls": "shop-menu",
                    onFocus: openShop,
                    onClick: () => closeShop(),
                  })}
                  className={`group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-3 text-[15px] font-semibold transition-colors duration-300 ${FOCUS} ${
                    on ? "text-[#033C72]" : "text-[#3B4A5E] hover:text-[#033C72]"
                  }`}
                >
                  {link.name}
                  {link.mega && (
                    <ChevronDown
                      size={16}
                      strokeWidth={2.4}
                      aria-hidden="true"
                      className={`transition-transform duration-300 ${shopOpen ? "rotate-180" : ""}`}
                    />
                  )}
                  <Swoosh show={on} />
                </Link>
              );
              if (!link.mega) return item;

              return (
                <div
                  key={link.name}
                  onMouseEnter={openShop}
                  onMouseLeave={() => closeShop(140)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && closeShop()}
                  className="flex h-full items-center"
                >
                  {item}

                  {/* Shop menu: 2 rows of 3 photos, with the wholesale note beside them */}
                  <div
                    id="shop-menu"
                    className={`absolute inset-x-0 top-full max-h-[calc(100dvh-66px)] overflow-y-auto rounded-b-[2rem] bg-white shadow-[0_40px_60px_-20px_rgba(3,60,114,0.35)] transition-[opacity,visibility,translate] duration-300 ease-out motion-reduce:transition-none ${
                      shopOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
                    }`}
                  >
                    <div className="mx-auto grid max-w-7xl grid-cols-[270px_1fr] gap-3 px-8 pb-7 pt-4 xl:grid-cols-[310px_1fr]">
                      <div className="flex flex-col rounded-3xl bg-[#033C72] p-7 text-white">
                        <p className="text-[26px] font-bold leading-tight">Vet tools and farm supplies</p>
                        <p className="mt-3 text-[15px] leading-relaxed text-white/85">
                          Wholesale and retail prices on every item. Ask us about bulk orders.
                        </p>
                        <div className="mt-auto grid gap-2.5 pt-6">
                          <Link href="/shop" onClick={() => closeShop()} className={`${ORANGE} h-12 text-[15px] hover:bg-white`}>
                            View all products
                          </Link>
                          <a
                            href={WHATSAPP_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex h-12 items-center justify-center gap-2 rounded-full border border-white/50 text-[15px] font-semibold transition-colors duration-300 hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#06284c] ${FOCUS}`}
                          >
                            <WhatsAppIcon /> Ask on WhatsApp
                          </a>
                        </div>
                      </div>

                      <ul className="grid grid-cols-3 gap-3">
                        {shopCategories.map((cat) => (
                          <li key={cat.name}>
                            <CategoryCard cat={cat} load={loadPhotos} onClick={() => closeShop()} className="h-[196px]" />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              className={`grid h-11 w-11 place-items-center rounded-full bg-[#E7F9EE] text-[#0B7A3B] transition-colors duration-300 hover:bg-[#25D366] hover:text-[#06284c] ${FOCUS}`}
            >
              <WhatsAppIcon />
            </a>
            <Link href="/shop" className={`${ORANGE} h-12 px-6 text-[15px] hover:bg-[#033C72] hover:text-white max-lg:hidden`}>
              Shop Now
            </Link>
            <button
              ref={openButton}
              type="button"
              onClick={() => {
                setLoadPhotos(true);
                setDrawerOpen(true);
              }}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="phone-menu"
              className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-[#033C72] text-white lg:hidden ${FOCUS}`}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Dims the page behind either menu */}
      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className={`fixed inset-0 bg-[#06284c]/50 transition-opacity duration-300 ${
          drawerOpen ? "z-[60] opacity-100 lg:hidden" : `pointer-events-none z-40 ${shopOpen ? "opacity-0 lg:opacity-100" : "opacity-0"}`
        }`}
      />

      {/* Phone menu */}
      <aside
        id="phone-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed right-0 top-0 z-[70] flex h-dvh w-[420px] max-w-[92vw] flex-col rounded-l-[1.75rem] bg-white shadow-2xl transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          drawerOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/" onClick={closeDrawer} aria-label="PetsFriendly homepage" className={`rounded-lg ${FOCUS}`}>
            <Image src="/imgs/logo1.png" alt="PetsFriendly" width={300} height={140} className="h-auto w-[120px] object-contain" />
          </Link>
          <button
            ref={closeButton}
            type="button"
            onClick={closeDrawer}
            aria-label="Close menu"
            className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-[#F7F3EE] text-[#033C72] ${FOCUS}`}
          >
            <X size={21} />
          </button>
        </div>

        <nav aria-label="Phone navigation" className="flex-1 overflow-y-auto overscroll-contain px-4 pb-5">
          <div className="flex items-baseline justify-between px-1 pb-2.5">
            <p className="text-[19px] font-bold text-[#033C72]">Shop</p>
            <Link href="/shop" onClick={closeDrawer} className={`rounded py-1.5 text-[15px] font-semibold text-[#A8560B] underline underline-offset-4 ${FOCUS}`}>
              All products
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-2.5">
            {shopCategories.map((cat) => (
              <li key={cat.name}>
                <CategoryCard cat={cat} load={loadPhotos} onClick={closeDrawer} small className="h-[112px]" />
              </li>
            ))}
          </ul>

          <ul className="mt-4">
            {navLinks
              .filter((link) => !link.mega)
              .map((link) => (
                <li key={link.name} className="border-b border-[#F1EDE6] last:border-0">
                  <Link
                    href={link.href}
                    onClick={closeDrawer}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`flex items-center justify-between rounded-lg px-2 py-3.5 text-[17px] font-semibold ${FOCUS} ${
                      isActive(link.href) ? "text-[#A8560B]" : "text-[#033C72]"
                    }`}
                  >
                    {link.name}
                    <ArrowRight size={18} aria-hidden="true" className="text-[#E28220]" />
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        {/* Always in reach at the bottom */}
        <div className="grid grid-cols-2 gap-2.5 border-t border-[#F1EDE6] p-4">
          <Link href="/shop" onClick={closeDrawer} className={`${ORANGE} h-12 text-[15px]`}>
            Shop Now
          </Link>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-[#06284c] ${FOCUS}`}
          >
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      </aside>
    </>
  );
}

/* A shop category with its photo behind the name */
function CategoryCard({ cat, load, small = false, className = "", ...props }) {
  return (
    <Link
      href={cat.href}
      className={`group relative isolate flex items-end overflow-hidden bg-[#033C72] text-white ${FOCUS} ${
        small ? "rounded-2xl p-3" : "rounded-3xl p-4"
      } ${className}`}
      {...props}
    >
      {load && (
        // plain <img>, so photos from other websites work without next.config changes
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cat.image}
          alt=""
          style={{ objectPosition: cat.position }}
          className="absolute inset-0 -z-20 h-full w-full max-w-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      )}
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06284c]/95 via-[#06284c]/35 to-transparent" />
      <span className="flex w-full items-end justify-between gap-2">
        <span>
          <span className={`block font-bold leading-tight ${small ? "text-[16px]" : "text-[19px]"}`}>{cat.name}</span>
          {!small && <span className="mt-1 block text-[13px] text-white/90">{cat.hint}</span>}
        </span>
        {!small && (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#033C72] transition-colors duration-300 group-hover:bg-[#E28220]">
            <ArrowRight size={18} aria-hidden="true" />
          </span>
        )}
      </span>
    </Link>
  );
}

/* The orange curve from the logo, drawn under the current page */
function Swoosh({ show }) {
  return (
    <svg
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`absolute bottom-1 left-3 h-[7px] w-[calc(100%-1.5rem)] origin-left transition-transform duration-300 motion-reduce:transition-none ${
        show ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    >
      <path d="M0 1C30 11 72 11 100 0 72 7 30 7 0 1Z" fill="#E28220" />
    </svg>
  );
}

function WhatsAppIcon({ size = 21 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5Z" />
      <path d="M9 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 1c-.2 1.2-1 2-2.2 2-3.5-.3-6.8-3.6-7.1-7.1 0-1.2.8-2 2-2.2l1 2L9 9.5Z" />
    </svg>
  );
}