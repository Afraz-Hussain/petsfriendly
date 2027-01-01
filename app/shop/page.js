
import Shop from "./Shopview";

const siteUrl = "https://petsfriendly.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),

  title:
    "Online Pet Shop in Lahore, Pakistan | Pet Food & Accessories | PetsFriendly",

  description:
    "Shop pet food, cat food, dog food, pet accessories and pet care essentials at PetsFriendly. Explore retail prices and order through WhatsApp in Lahore and across Pakistan.",

  keywords: [
    "pet shop in Lahore",
    "online pet shop Pakistan",
    "pet store Lahore",
    "pet food online Pakistan",
    "buy cat food in Lahore",
    "dog food Pakistan",
    "cat accessories Pakistan",
    "dog accessories Lahore",
    "pet supplies Pakistan",
    "PetsFriendly",
  ],

  alternates: {
    canonical: "/shop",
  },

  openGraph: {
    title: "PetsFriendly | Online Pet Shop in Lahore, Pakistan",
    description:
      "Explore pet food, cat and dog accessories and pet care essentials. Browse retail prices and order through WhatsApp.",
    url: "/shop",
    siteName: "PetsFriendly",
    locale: "en_PK",
    type: "website",
    images: [
      {
        url: "/imgs/cat_and_dog.jpg",
        width: 1200,
        height: 630,
        alt: "PetsFriendly online pet shop",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "PetsFriendly | Pet Shop in Pakistan",
    description:
      "Shop pet food, accessories and pet care essentials in Lahore and across Pakistan.",
    images: ["/imgs/cat_and_dog.jpg"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export default function Page() {
  return <Shop />;
}
