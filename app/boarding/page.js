// app/boarding/page.js  (server component: SEO lives here)
import BoardingView from './boardingView'
import { PACKAGES } from './Packages'  // ✅ sahi
import { FAQS, AREAS } from './boardingData'

const SITE = 'https://petsfriendly.vercel.app'
const OG_IMG =
  'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=80'

// ---- Fill these in. Leave as null / [] to omit: wrong data hurts local SEO more than missing data ----
const BUSINESS = {
  phone: '+92-301-4288772', // check it is the boarding number
  streetAddress: null, // e.g. 'Shop 12, Main Boulevard, near Bahria Town'
  postalCode: null,
  geo: null, // e.g. { lat: 31.3615, lng: 74.1850 } (copy from Google Maps)
  hours: null, // e.g. ['Mo-Su 09:00-21:00']
  sameAs: [], // Google Business Profile, Facebook, Instagram links
}

export const metadata = {
  metadataBase: new URL(SITE),
  title: 'Pet Boarding in Lahore | Cat & Dog Boarding | PetsFriendly',
  description:
    'Safe cat and dog boarding in Lahore for Bahria Town, Jubilee Town and Tricon Village. Vet-led care, photo updates and instant prices. Book on WhatsApp.',
  keywords: [
    'pet boarding Lahore',
    'cat boarding Lahore',
    'dog boarding Lahore',
    'pet hotel Lahore',
    'pet boarding Bahria Town Lahore',
    'pet boarding Jubilee Town Lahore',
    'pet boarding Tricon Village Lahore',
    'cat boarding packages Lahore',
    'dog boarding price Lahore',
    'PetsFriendly',
  ],
  alternates: { canonical: '/boarding' },
  openGraph: {
    title: 'Pet Boarding in Lahore | Cat & Dog Boarding | PetsFriendly',
    description: 'Cat and dog boarding in Lahore, near Bahria Town. See prices and book on WhatsApp.',
    url: `${SITE}/boarding`,
    siteName: 'PetsFriendly',
    locale: 'en_PK',
    type: 'website',
    images: [{ url: OG_IMG, width: 1200, height: 630, alt: 'Dog and cat boarding at PetsFriendly, Lahore' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pet Boarding in Lahore | Cat & Dog Boarding | PetsFriendly',
    description: 'Cat and dog boarding in Lahore, near Bahria Town. Book on WhatsApp.',
    images: [OG_IMG],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  },
  other: { 'geo.region': 'PK-PB', 'geo.placename': 'Lahore' },
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// real prices from your packages data, so they never go out of date
const offers = Object.entries(PACKAGES).flatMap(([type, p]) =>
  p.tiers.map((t) => ({
    '@type': 'Offer',
    name: `${cap(type)} boarding: ${t.name}`,
    priceSpecification: { '@type': 'UnitPriceSpecification', price: t.price, priceCurrency: 'PKR', unitText: 'DAY' },
    itemOffered: { '@type': 'Service', name: `${cap(type)} boarding in Lahore`, areaServed: 'Lahore' },
  }))
)

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE}/#business`,
      name: 'PetsFriendly',
      url: `${SITE}/boarding`,
      image: OG_IMG,
      description:
        'Cat boarding and dog boarding in Lahore, near Bahria Town. Vet-led care, separate areas for dogs and cats, and photo updates on WhatsApp.',
      telephone: BUSINESS.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: BUSINESS.streetAddress || 'Near Bahria Town',
        addressLocality: 'Lahore',
        addressRegion: 'Punjab',
        ...(BUSINESS.postalCode && { postalCode: BUSINESS.postalCode }),
        addressCountry: 'PK',
      },
      ...(BUSINESS.geo && { geo: { '@type': 'GeoCoordinates', latitude: BUSINESS.geo.lat, longitude: BUSINESS.geo.lng } }),
      ...(BUSINESS.hours && { openingHours: BUSINESS.hours }),
      ...(BUSINESS.sameAs.length && { sameAs: BUSINESS.sameAs }),
      areaServed: AREAS.map((a) => ({ '@type': 'Place', name: a.place })),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Pet boarding packages in Lahore', itemListElement: offers },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'Pet boarding in Lahore', item: `${SITE}/boarding` },
      ],
    },
  ],
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <BoardingView />
    </>
  )
}