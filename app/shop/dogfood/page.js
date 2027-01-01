// app/shop/dogfood/page.js
import { notFound } from "next/navigation";
import raw from "../../data/dogfood.json";
import { breadcrumbJsonLd, JsonLd, pageSeo } from "../../seo";
import DogFood from "./Dogfoodview";

const PER_PAGE = 15; // keep the same as in Dogfoodview.jsx
export const instant = false;
// works with the small dogfood.json and with the full ePets file
const products = (raw.products ?? raw).map((p) => {
  if (!p.variants) return { ...p, brand: p.brand ?? "" };
  const prices = p.variants.map((v) => Number(v.price)).filter((n) => n > 0);
  return {
    id: p.id,
    name: p.title.replace(/\s+/g, " ").trim(),
    brand: p.vendor ?? "",
    price: prices.length ? Math.min(...prices) : null,
    priceFrom: new Set(prices).size > 1,
    image: p.images[0]?.src ?? null,
  };
});

// filter buttons: a brand shows only when the file has products of it, biggest first
const BRANDS = ["Royal Canin", "Reflex", "Mera", "Procan", "Diamond", "Petline", "Taste of the Wild", "Big Paw", "Nourvet", "Pet Nosh"];
const count = (word) => products.filter((p) => p.name.toLowerCase().includes(word.toLowerCase())).length;
const filters = ["Puppy", ...BRANDS.filter(count).sort((a, b) => count(b) - count(a)).slice(0, 8)];

const pageNumber = async (searchParams) => {
  const n = Number((await searchParams).page);
  return Number.isInteger(n) && n > 1 ? n : 1;
};

export async function generateMetadata({ searchParams }) {
  return pageSeo("/shop/dogfood", await pageNumber(searchParams));
}

export default async function Page({ searchParams }) {
  const page = await pageNumber(searchParams);
  if (page > Math.max(1, Math.ceil(products.length / PER_PAGE))) notFound();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(["Home", "/"], ["Shop", "/shop"], ["Dog Food", "/shop/dogfood"])} />
      <DogFood products={products} filters={filters} initialPage={page} />
    </>
  );
}