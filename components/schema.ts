import { absoluteUrl, business, primaryCity, serviceAreas, SITE_URL } from "@/config";

/** Build JSON-LD structured data objects from centralized business data. */

const LOCALBUSINESS_ID = `${SITE_URL}/#localbusiness`;
const WEBSITE_ID = `${SITE_URL}/#website`;

function postalAddress() {
  const a = business.address;
  return {
    "@type": "PostalAddress",
    streetAddress: a.street,
    addressLocality: a.locality,
    addressRegion: a.region,
    ...(a.postalCode ? { postalCode: a.postalCode } : {}),
    addressCountry: a.countryCode,
  };
}

const areaServed = [
  { "@type": "City", name: primaryCity },
  ...serviceAreas.map(({ name }) => ({ "@type": "Place", name })),
];

// The owner confirmed the physical shop. Keep one stable entity across all pages.
export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": LOCALBUSINESS_ID,
    name: business.name,
    logo: `${SITE_URL}/android-chrome-512x512.png`,
    image: `${SITE_URL}/home-page.jpg`,
    url: absoluteUrl(),
    telephone: business.phone.tel,
    email: business.email,
    address: postalAddress(),
    areaServed,
    hasMap: business.maps.placeUrl,
    sameAs: [business.maps.profileUrl, business.maps.placeUrl, business.social.facebook].filter(Boolean),
  };
}

/** WebSite. */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl(),
    name: business.name,
    publisher: { "@id": LOCALBUSINESS_ID },
    inLanguage: "en",
  };
}

/** BreadcrumbList from an ordered list of {name, path}. */
export function breadcrumbSchema(
  crumbs: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** Service on a genuine service page. */
export function serviceSchema(opts: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    serviceType: opts.name,
    provider: { "@id": LOCALBUSINESS_ID },
    areaServed,
    url: `${SITE_URL}${opts.path}`,
  };
}

/** FAQPage from FAQ entries. */
export function faqSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
