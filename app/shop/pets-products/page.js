import { Suspense } from "react";
import PetsView from "./petsview";
import birds from "../../data/birdsprods.json";

const SITE = "PetsFriendly";

// To include pets: import pets from "../../data/petsprods.json" and add
// ...pets.map((p) => ({ ...p, kind: "pets" })), above the birds line.
const CATALOG = [...birds.map((p) => ({ ...p, kind: "birds" }))];
const KINDS = [...new Set(CATALOG.map((p) => p.kind))];

const BASE_DESCRIPTION =
  KINDS.length > 1
    ? "Cat, dog, rabbit and bird supplies in Lahore: harnesses, litter trays, grooming, pigeon feeders, drinkers, perches and rings. Retail and wholesale at PetsFriendly, Bahria Town."
    : KINDS[0] === "birds"
    ? "Bird and pigeon supplies in Lahore: feeding trays, drinkers, perches, nests, rings, swings and heating bulbs. Retail and wholesale at PetsFriendly, Bahria Town."
    : "Cat, dog and rabbit supplies in Lahore: harnesses, litter trays, grooming, beds and toys. Retail and wholesale at PetsFriendly, Bahria Town.";

export async function generateMetadata({ searchParams }) {
  const { category, type } = (await searchParams) ?? {};
  const kind = KINDS.includes(type) ? type : KINDS.length === 1 ? KINDS[0] : null;
  const cat = CATALOG.find(
    (p) => p.category === category && (!kind || p.kind === kind)
  )?.category;

  const who = kind === "birds" ? "Birds" : kind === "pets" ? "Pets" : "Pets & Birds";

  let title = `Pet & Bird Supplies in Lahore | ${SITE} Bahria Town`;
  let description = BASE_DESCRIPTION;

  if (cat) {
    title = `${cat} for ${who} in Lahore | ${SITE}`;
    description = `Shop ${cat.toLowerCase()} for ${who.toLowerCase()} at ${SITE}, Bahria Town Lahore. Retail and wholesale prices, order on WhatsApp.`;
  } else if (kind === "birds") {
    title = `Bird & Pigeon Supplies in Lahore | ${SITE}`;
    description =
      "Feeders, drinkers, perches, nests, rings, dummy eggs and heating bulbs for pigeons, love birds, finches, cockatiels and poultry. PetsFriendly, Bahria Town Lahore.";
  } else if (kind === "pets") {
    title = `Cat & Dog Supplies in Lahore | ${SITE}`;
    description =
      "Cat and dog harnesses, litter trays, grooming brushes, shampoos, beds, bowls, scratchers and toys. PetsFriendly, Bahria Town Lahore.";
  }

  return {
    title,
    description,
    keywords: [
      "pet shop Lahore",
      "bird accessories Lahore",
      "pigeon supplies Lahore",
      "cat accessories Lahore",
      "dog harness Lahore",
      "cat litter tray Lahore",
      "pet grooming products Lahore",
      "bird rings Pakistan",
      "wholesale pet supplies Pakistan",
      "PetsFriendly",
      "Dr Atiq PetsFriendly",
    ],
    openGraph: { title, description, type: "website", locale: "en_PK", siteName: SITE },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

const catalogFor = (kind, name) => ({
  "@type": "OfferCatalog",
  name,
  itemListElement: [...new Set(CATALOG.filter((p) => p.kind === kind).map((p) => p.category))].map(
    (c) => ({
      "@type": "OfferCatalog",
      name: c,
      itemListElement: CATALOG.filter((p) => p.kind === kind && p.category === c).map((p) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Product", name: p.name, description: p.description },
      })),
    })
  ),
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "PetStore",
  name: SITE,
  description: BASE_DESCRIPTION,
  telephone: "+923014288772",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Near Punjab Government Housing Society, Bahria Town",
    addressLocality: "Lahore",
    addressRegion: "Punjab",
    addressCountry: "PK",
  },
  areaServed: "Lahore, Pakistan",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Pet and bird supplies",
    itemListElement: KINDS.map((k) =>
      catalogFor(k, k === "birds" ? "Bird supplies" : "Pet supplies")
    ),
  },
};

function PetsLoading() {
  return (
    <div className="min-h-screen bg-[#F3F6F9]">
      <div className="h-[70vh] animate-pulse bg-[#033C72]/90" />
      <div className="mx-auto -mt-10 max-w-7xl animate-pulse rounded-t-[40px] bg-[#F3F6F9] px-4 pt-8">
        <div className="h-16 rounded-[28px] bg-slate-200" />
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-[26px] bg-slate-200" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function PetsContent({ searchParams }) {
  const params = await searchParams;
  return (
    <PetsView
      initialCategory={params?.category ?? null}
      initialType={params?.type ?? "all"}
    />
  );
}

export default function Page({ searchParams }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Suspense fallback={<PetsLoading />}>
        <PetsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}