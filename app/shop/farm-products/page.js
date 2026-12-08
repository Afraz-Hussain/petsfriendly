
import { Suspense } from "react";
import FamoraPage from "./farmo";

export const metadata = {
  title:
    "Farmora Veterinary & Livestock Products in Bahria Town Lahore | PetsFriendly",

  description:
    "Explore livestock equipment, veterinary tools and animal care products at PetsFriendly near Punjab Government Housing Society, Bahria Town Lahore. Contact Dr. Atiq.",

  keywords: [
    "PetsFriendly",
    "Farmora products Lahore",
    "Veterinary tools Lahore",
    "Livestock equipment Lahore",
    "Veterinary supplies Bahria Town",
    "Farm equipment Lahore",
    "Animal care products Pakistan",
    "Dr Atiq PetsFriendly",
  ],

  openGraph: {
    title: "Farmora Products | PetsFriendly Lahore",
    description:
      "Shop livestock and veterinary essentials near Bahria Town Lahore.",
    type: "website",
    locale: "en_PK",
    siteName: "PetsFriendly",
  },

  robots: {
    index: true,
    follow: true,
  },
};

function FarmoraLoading() {
  return (
    <div className="min-h-screen bg-[#F7F8FA] px-4 py-16">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-64 rounded-3xl bg-[#062B50]/10" />
        <div className="mt-8 h-12 w-1/2 rounded-xl bg-slate-200" />
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function FarmoraContent({ searchParams }) {
  const params = await searchParams;

  return (
    <FamoraPage initialCategory={params?.category ?? null} />
  );
}

export default function Page({ searchParams }) {
  return (
    <Suspense fallback={<FarmoraLoading />}>
      <FarmoraContent searchParams={searchParams} />
    </Suspense>
  );
}
