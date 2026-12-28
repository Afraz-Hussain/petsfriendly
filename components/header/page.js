"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const WHATSAPP_NUMBER = "923014288772"; // country code + number, no + or spaces

// Main nav links (Shop opens a mega menu)
const navLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Shop", href: "/shop", mega: true },
  { name: "Boarding", href: "/boarding" },
 
  { name: "Our Packages", href: "/packages" },
  { name: "Booking", href: "/booking" },
];

// Shop categories. Give each one its own page with `href`.
// If `href` is missing, it falls back to /shop?category=Name
// image    : the photo behind the category, from public/imgs or a full URL
// position : which part of the photo to keep in view ("left/right% top/bottom%")
// lift     : true moves the photo up, when the animals sit low and hide behind the name
const shopCategories = [
  {
    name: "Famora",
    hint: "Applicators and tag pens",
    href: "/shop/farm-products",
    image:
      "https://images.pexels.com/photos/20501941/pexels-photo-20501941.jpeg?auto=compress&cs=tinysrgb&w=900",
    position: "50% 20%",
  },
  {
    name: "Birds and Animals",
    hint: "Birds and animals",
    href: "/shop/pets-products",
    image: "/imgs/banner01.avif",
    position: "53% 70%",
    lift: true,
  },
  {
    name: "Eggs & Chicks",
    hint: "Eggs and chicks",
    href: "/eggs",
    image:
      "https://images.unsplash.com/photo-1546272989-40c92939c6c2?auto=format&fit=crop&w=900&q=80",
    position: "50% 55%",
  },
   {
    name: "Cat Food",
    hint: "High-quality cat food",
    href: "/shop/catfood",
    image:
      "https://images.pexels.com/photos/20635786/pexels-photo-20635786.jpeg",
    position: "50% 55%",
  },

  {
    name: "Pets Cages",
    hint: "Cages for your pets",
    href: "/shop/cage",
    image:
      "https://images.pexels.com/photos/2888319/pexels-photo-2888319.jpeg",
    position: "50% 55%",
  },
];

const categoryHref = (cat) =>
  cat.href ?? `/shop?category=${encodeURIComponent(cat.name)}`;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [shopOpen, setShopOpen] = useState(false); // desktop mega menu
  const [mobileShopOpen, setMobileShopOpen] = useState(true); // mobile accordion, open so the photos show
  const [loadPhotos, setLoadPhotos] = useState(false); // photos load on first use, not on page load
  const closeTimer = useRef(null);
  const pathname = usePathname();
  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname?.startsWith(`${href}/`);

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello PetsFriendly! I would like to know more about your products."
  )}`;

  const openMega = useCallback(() => {
    clearTimeout(closeTimer.current);
    setLoadPhotos(true);
    setShopOpen(true);
  }, []);

  const closeMega = useCallback((delay = 120) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setShopOpen(false), delay);
  }, []);

  // Header shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus with Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setShopOpen(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  // Prevent body scrolling when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Clear pending timer on unmount
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const closeAll = () => {
    setShopOpen(false);
    setMenuOpen(false);
  };

  return (
    <>
      {/* Main Header */}
      <header
        onMouseEnter={() => setLoadPhotos(true)}
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-[0_3px_20px_rgba(3,60,114,0.08)]"
            : "bg-white border-b border-[#F1EDE6]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex items-center justify-between h-[82px] gap-5">
            {/* Logo */}
            <Link
              href="/"
              aria-label="PetsFriendly Homepage"
              className="shrink-0 group"
            >
              <Image
                src="/imgs/logo1.png"
                alt="PetsFriendly - Pet and Veterinary Products"
                width={500}
                height={230}
                priority
                className="w-[135px] sm:w-[160px] h-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden lg:flex h-full items-center gap-0.5 xl:gap-1"
            >
              {navLinks.map((link) =>
                link.mega ? (
                  <div
                    key={link.name}
                    className="relative flex h-full items-center"
                    onMouseEnter={openMega}
                    onMouseLeave={() => closeMega()}
                  >
                    <Link
                      href={link.href}
                      aria-haspopup="true"
                      aria-expanded={shopOpen}
                      aria-controls="shop-mega-menu"
                      onClick={() => setShopOpen(false)}
                      onFocus={openMega}
                      className={`relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[14px] font-semibold rounded-full transition-colors duration-300 ${
                        shopOpen || isActive(link.href)
                          ? "text-[#033C72]"
                          : "text-[#334155] hover:text-[#033C72]"
                      }`}
                    >
                      {link.name}
                      <ChevronIcon open={shopOpen} />
                      <Swoosh show={shopOpen || isActive(link.href)} />
                    </Link>
                  </div>
                ) : (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`relative px-3.5 py-2.5 text-[14px] font-semibold rounded-full transition-colors duration-300 group ${
                      isActive(link.href)
                        ? "text-[#033C72]"
                        : "text-[#334155] hover:text-[#033C72]"
                    }`}
                  >
                    {link.name}
                    <Swoosh show={isActive(link.href)} />
                  </Link>
                )
              )}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* WhatsApp Icon */}
              <Link
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                className="flex items-center justify-center w-11 h-11 rounded-full text-[#64748B] border border-[#E2E8F0] hover:bg-[#25D366] hover:text-white hover:border-[#25D366] hover:scale-110 transition-all duration-300"
              >
                <WhatsAppIcon />
              </Link>

              {/* Shop Button */}
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E28220] px-6 py-3 text-[14px] font-semibold text-[#06284c] hover:bg-[#033C72] hover:text-white transition-colors duration-300"
              >
                Shop Now
              </Link>
            </div>

            {/* Mobile Actions */}
            <div className="flex lg:hidden items-center gap-2">
              <Link
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="flex items-center justify-center w-10 h-10 rounded-full text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all duration-300"
              >
                <WhatsAppIcon />
              </Link>

              <button
                onClick={() => {
                  setLoadPhotos(true);
                  setMenuOpen(true);
                }}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-drawer"
                className="flex items-center justify-center w-10 h-10 rounded-full text-[#033C72] hover:bg-[#FFF5E9] transition-colors duration-300"
              >
                <HamburgerIcon />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Mega Menu: one photo card per category */}
        <div
          id="shop-mega-menu"
          onMouseEnter={openMega}
          onMouseLeave={() => closeMega()}
          className={`hidden lg:block absolute left-0 right-0 top-full overflow-hidden rounded-b-[2rem] bg-white shadow-[0_30px_60px_rgba(3,60,114,0.22)] transition-[opacity,visibility] duration-200 ${
            shopOpen
              ? "visible opacity-100"
              : "invisible opacity-0 pointer-events-none"
          }`}
        >
          <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-5 pb-7">
            <ul className="grid grid-cols-5 gap-3">
              {shopCategories.map((cat, i) => (
                <li
                  key={cat.name}
                  style={{ transitionDelay: shopOpen ? `${i * 70}ms` : "0ms" }}
                  className={`transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none ${
                    shopOpen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                  }`}
                >
                  <CategoryCard
                    cat={cat}
                    load={loadPhotos}
                    onClick={closeAll}
                    className="h-[300px] xl:h-[330px]"
                  />
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-8 rounded-3xl bg-[#033C72] px-8 py-6 text-white">
              <div>
                <p className="text-[18px] font-semibold leading-snug">
                  Vet tools and farm supplies
                </p>
                <p className="mt-1 text-[14px] text-white/80 leading-relaxed">
                  Wholesale and retail prices on every item. Ask us about bulk
                  orders.
                </p>
              </div>
              <div className="flex flex-none gap-3">
                <Link
                  href="/shop"
                  onClick={closeAll}
                  className="flex items-center justify-center rounded-full bg-[#E28220] px-6 py-3 text-[14px] font-semibold text-[#06284c] hover:bg-white transition-colors duration-300"
                >
                  View all products
                </Link>
                <Link
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-white/50 px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#25D366] hover:border-[#25D366] hover:text-[#06284c] transition-colors duration-300"
                >
                  <WhatsAppIcon />
                  Ask on WhatsApp
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Dims the page while the shop menu is open */}
      <div
        aria-hidden="true"
        className={`hidden lg:block fixed inset-0 z-40 bg-[#06284c]/45 transition-opacity duration-300 pointer-events-none ${
          shopOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Mobile Drawer Overlay */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-[60] bg-[#033C72]/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className={`fixed top-0 right-0 z-[70] h-full w-[380px] max-w-[88vw] bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out lg:hidden flex flex-col ${
          menuOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-[#F1EDE6]">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            aria-label="Go to homepage"
          >
            <Image
              src="/imgs/logo1.png"
              alt="PetsFriendly"
              width={300}
              height={140}
              className="w-[120px] h-auto object-contain"
            />
          </Link>

          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
            className="flex items-center justify-center w-9 h-9 rounded-full text-[#033C72] hover:bg-[#FFF5E9] hover:text-[#E28220] transition-colors"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Drawer Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="flex-1 overflow-y-auto px-4 py-4"
        >
          <ul className="space-y-0.5">
            {navLinks.map((link) =>
              link.mega ? (
                <li key={link.name}>
                  <button
                    type="button"
                    onClick={() => setMobileShopOpen((v) => !v)}
                    aria-expanded={mobileShopOpen}
                    aria-controls="mobile-shop-list"
                    className="w-full flex items-center px-3 py-3.5 rounded-xl text-[17px] font-semibold text-[#033C72] hover:bg-[#FFF5E9] transition-colors duration-300"
                  >
                    {link.name}
                    <span className="ml-auto text-[#E28220]">
                      <ChevronIcon open={mobileShopOpen} />
                    </span>
                  </button>

                  <div
                    id="mobile-shop-list"
                    className={`grid transition-all duration-300 ease-out ${
                      mobileShopOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <ul
                      className={`overflow-hidden space-y-2.5 px-1 ${
                        mobileShopOpen ? "visible" : "invisible"
                      }`}
                    >
                      {shopCategories.map((cat) => (
                        <li key={cat.name}>
                          <CategoryCard
                            cat={cat}
                            load={loadPhotos}
                            onClick={closeAll}
                            small
                            className="h-[116px]"
                          />
                        </li>
                      ))}
                      <li className="pb-3">
                        <Link
                          href="/shop"
                          onClick={closeAll}
                          className="block rounded-xl px-3 py-2.5 text-[15px] font-semibold text-[#A8560B] hover:bg-[#FFF5E9]"
                        >
                          All products
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`flex items-center px-3 py-3.5 rounded-xl text-[17px] font-semibold transition-colors duration-300 ${
                      isActive(link.href)
                        ? "bg-[#FFF5E9] text-[#A8560B]"
                        : "text-[#033C72] hover:bg-[#FFF5E9]"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              )
            )}
          </ul>

          {/* Mobile CTA Buttons */}
          <div className="mt-5 space-y-3">
            <Link
              href="/booking"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center w-full rounded-full border-[1.5px] border-[#033C72] px-5 py-3.5 text-[14px] font-semibold text-[#033C72] hover:bg-[#033C72] hover:text-white transition-all duration-300"
            >
              Book a Vet Consultation
            </Link>

            <Link
              href="/shop"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center w-full rounded-full bg-[#E28220] px-5 py-3.5 text-[14px] font-semibold text-[#06284c] hover:bg-[#033C72] hover:text-white transition-colors duration-300"
            >
              Shop Now
            </Link>

            <Link
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-full bg-[#25D366] px-5 py-3.5 text-[14px] font-semibold text-[#06284c] hover:bg-[#4be083] transition-all duration-300"
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </Link>
          </div>
        </nav>

        {/* Drawer Footer */}
        <div className="px-6 py-5 border-t border-[#F1EDE6]">
          <p className="text-[12px] text-[#94A3B8] text-center">
            Caring for your pets, every day. 🐾
          </p>
        </div>
      </aside>
    </>
  );
}

/* A shop category with its photo behind the name */
function CategoryCard({ cat, load, small = false, className = "", ...props }) {
  return (
    <Link
      href={categoryHref(cat)}
      className={`group relative isolate flex items-end overflow-hidden bg-[#033C72] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-6px] focus-visible:outline-[#E28220] ${
        small ? "rounded-2xl" : "rounded-3xl"
      } ${className}`}
      {...props}
    >
      {load && (
        // plain <img>, so photos from other websites work without next.config changes
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cat.image}
          alt=""
          style={{
            objectPosition: cat.position,
            top: cat.lift && !small ? "-22%" : 0,
            height: cat.lift && !small ? "122%" : "100%",
          }}
          className="absolute inset-x-0 -z-20 w-full max-w-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      )}
      <span
        className={`absolute inset-0 -z-10 ${
          small
            ? "bg-gradient-to-r from-[#06284c]/90 via-[#06284c]/55 to-transparent"
            : "bg-gradient-to-t from-[#06284c]/95 via-[#06284c]/30 to-transparent"
        }`}
      />
      <span
        className={`flex w-full items-end justify-between gap-2 ${
          small ? "p-4" : "p-4 xl:p-5"
        }`}
      >
        <span>
          <span
            className={`block font-semibold leading-tight text-white ${
              small ? "text-[18px]" : "text-[18px] xl:text-[21px]"
            }`}
          >
            {cat.name}
          </span>
          <span className={`mt-1 block text-white/90 ${small ? "text-[13px]" : "text-[13px] xl:text-[14px]"}`}>
            {cat.hint}
          </span>
        </span>
        <span
          className={`flex flex-none items-center justify-center rounded-full bg-white text-[#033C72] transition-colors duration-300 group-hover:bg-[#E28220] ${
            small ? "h-9 w-9" : "h-9 w-9 xl:h-11 xl:w-11"
          }`}
        >
          <ArrowIcon />
        </span>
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
      className={`absolute bottom-0.5 left-3 right-3 h-[7px] w-[calc(100%-1.5rem)] origin-left transition-transform duration-300 motion-reduce:transition-none ${
        show ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    >
      <path d="M0 1C30 11 72 11 100 0 72 7 30 7 0 1Z" fill="#E28220" />
    </svg>
  );
}

/* Arrow Icon */
function ArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* Chevron Icon */
function ChevronIcon({ open }) {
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
      className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/* WhatsApp Icon */
function WhatsAppIcon() {
  return (
    <svg
      width="21"
      height="21"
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

/* Hamburger Icon */
function HamburgerIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

/* Close Icon */
function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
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