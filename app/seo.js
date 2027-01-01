// app/seo.js : all SEO text in one place
export const SITE = {
  url: "https://petsfriendly.vercel.app/", // CHANGE THIS: your real domain, no / at the end
  name: "PetsFriendly",
  phone: "+923014288772",
  city: "Lahore",
  image: "/imgs/logo1.png",
  // Fill this in only when it is your real shop address, e.g. "Shop 1, Main Road"
  street: "",
};

// path: [title, description]. A path listed here also goes into sitemap.xml
export const PAGES = {
  "/": ["PetsFriendly | Pet and Veterinary Products in Lahore", "Shop cat food, pet cages, birds, eggs and chicks, and veterinary tools in Lahore. See prices and order on WhatsApp."],
  "/shop": ["Pet Shop in Lahore", "Browse cat food, cages, birds and animals, eggs and chicks, and farm products. Order on WhatsApp."],
  "/shop/catfood": ["Cat Food in Lahore: Prices and Brands", "Compare dry food, jelly pouches and tins from Royal Canin, Mera, Petline, Reflex and Whiskas. See the price and order on WhatsApp."],
  "/shop/dogfood": ["Dog Food in Lahore: Prices and Brands", "Compare dry food, jelly pouches and tins from Royal Canin, Mera, Petline, Reflex and Whiskas. See the price and order on WhatsApp."],
  "/shop/cage": ["Bird and Hen Cages in Lahore", "Cages for cockatiels, lovebirds, budgies, parakeets, finches and hens. Compare sizes and prices, then order on WhatsApp."],
  "/shop/pets-products": ["Birds and Animals for Sale in Lahore", "See the birds and animals available at PetsFriendly and ask about them on WhatsApp."],
  "/shop/farm-products": ["Famora Applicators and Tag Pens", "Famora applicators, tag pens and farm supplies at wholesale and retail prices. Ask about bulk orders on WhatsApp."],
  "/eggs": ["Eggs and Chicks in Lahore", "Eggs and chicks from PetsFriendly. Check what is available and order on WhatsApp."],
  "/boarding": ["Pet Boarding in Lahore", "Leave your pet with PetsFriendly while you are away. Ask about boarding on WhatsApp."],
  "/packages": ["Our Packages", "See the PetsFriendly packages and choose the one that suits your pet."],
  "/booking": ["Book a Vet Consultation in Lahore", "Book a vet consultation for your pet with PetsFriendly."],
  "/about": ["About Us", "Learn about PetsFriendly, a pet and veterinary products shop in Lahore."],
  "/contact": ["Contact Us", "Contact PetsFriendly by phone or WhatsApp for pet food, cages and veterinary products."],
};

// use in a page.js: export const metadata = pageSeo("/about");
export function pageSeo(path, page = 1) {
  const [title, description] = PAGES[path];
  const url = page > 1 ? `${path}?page=${page}` : path;
  const full = page > 1 ? `${title} (Page ${page})` : title;
  return {
    title: path === "/" ? { absolute: full } : full,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: SITE.name, locale: "en_PK", title: full, description, url, images: [SITE.image] },
    twitter: { card: "summary_large_image", title: full, description, images: [SITE.image] },
  };
}

// use in app/layout.js
export const siteMetadata = {
  metadataBase: new URL(SITE.url),
  title: { default: PAGES["/"][0], template: `%s | ${SITE.name}` },
  description: PAGES["/"][1],
  // paste the code from Google Search Console here, then remove the two slashes
  // verification: { google: "PASTE-CODE" },
};

// tells Google the name, logo and phone of the business
export const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": SITE.street ? "PetStore" : "Organization",
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}${SITE.image}`,
  image: `${SITE.url}${SITE.image}`,
  telephone: SITE.phone,
  ...(SITE.street && {
    address: { "@type": "PostalAddress", streetAddress: SITE.street, addressLocality: SITE.city, addressCountry: "PK" },
  }),
};

export const breadcrumbJsonLd = (...items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE.url}${path}` })),
});

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}