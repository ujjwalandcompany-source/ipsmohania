// IPS Mohania - Structured Data (JSON-LD)
// EducationalOrganization schema for Google rich results

import type { WebsiteDataMap } from "@/types";

type JsonLdProps = {
  websiteData: WebsiteDataMap;
};

export function SchoolJsonLd({ websiteData }: JsonLdProps) {
  const baseUrl = process.env.AUTH_URL ?? "https://ipsmohania.edu.in";

  const schema = {
    "@context": "https://schema.org",
    "@type": "School",
    name: "Indian Public School Mohania",
    alternateName: "IPS Mohania",
    url: baseUrl,
    description:
      "IPS Mohania is a CBSE-affiliated school in Mohania, Kaimur, Bihar providing quality education from Nursery to Class XII.",
    address: {
      "@type": "PostalAddress",
      streetAddress: websiteData.contact_address ?? "NH-30, Mohania",
      addressLocality: "Mohania",
      addressRegion: "Bihar",
      postalCode: "821109",
      addressCountry: "IN",
    },
    telephone: websiteData.contact_phone ?? undefined,
    email: websiteData.contact_email ?? undefined,
    foundingDate: websiteData.school_founded_year ?? undefined,
    accreditedBy: {
      "@type": "Organization",
      name: "Central Board of Secondary Education (CBSE)",
      url: "https://cbse.gov.in",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "School Programs",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Course", name: "Pre-Primary (Nursery – UKG)" } },
        { "@type": "Offer", itemOffered: { "@type": "Course", name: "Primary (Class I – V)" } },
        { "@type": "Offer", itemOffered: { "@type": "Course", name: "Middle School (Class VI – VIII)" } },
        { "@type": "Offer", itemOffered: { "@type": "Course", name: "Secondary (Class IX – X)" } },
        { "@type": "Offer", itemOffered: { "@type": "Course", name: "Senior Secondary (Class XI – XII)" } },
      ],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
