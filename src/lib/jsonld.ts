import {
  SITE_URL,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION,
  ORG_EMAIL,
  ORG_AREA_SERVED,
  absoluteUrl,
  truncate,
} from "@/lib/site";
import type { ListingHours } from "@/lib/weekdays";

const LOGO_URL = absoluteUrl("/logo.png");

const SCHEMA_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function hhmm(time: string | null): string | null {
  if (!time) return null;
  const m = /^(\d{2}:\d{2})/.exec(time.trim());
  return m ? m[1] : null;
}

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: "BiharMart",
    url: SITE_URL,
    logo: LOGO_URL,
    image: LOGO_URL,
    email: ORG_EMAIL,
    description: SITE_DESCRIPTION,
    areaServed: ORG_AREA_SERVED,
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** ItemList of internal URLs — used on category / market / mall / brand collection pages. */
export function itemListLd(name: string, paths: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: paths.length,
    itemListElement: paths.map((path, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(path),
    })),
  };
}

export type ListingLdInput = {
  name: string;
  slug: string;
  description?: string | null;
  address?: string | null;
  area?: string | null;
  landmark?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  images?: string[];
  categories?: string[];
  hours?: ListingHours[];
  rating?: { value: number; count: number } | null;
};

export function listingLd(listing: ListingLdInput) {
  const url = absoluteUrl(`/listings/${listing.slug}`);
  const streetAddress = [listing.address, listing.area, listing.landmark].filter(Boolean).join(", ");

  const openingHours = (listing.hours ?? [])
    .filter((h) => !h.is_closed && hhmm(h.opens_at) && hhmm(h.closes_at))
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAYS[h.day_of_week - 1],
      opens: hhmm(h.opens_at),
      closes: hhmm(h.closes_at),
    }))
    .filter((h) => h.dayOfWeek);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": url,
    name: listing.name,
    url,
    description: truncate(listing.description, 500),
  };

  if (listing.images && listing.images.length > 0) {
    data.image = listing.images.map((src) => (src.startsWith("http") ? src : absoluteUrl(src)));
  }
  if (streetAddress || listing.city || listing.pincode) {
    data.address = {
      "@type": "PostalAddress",
      ...(streetAddress ? { streetAddress } : {}),
      ...(listing.city ? { addressLocality: listing.city } : {}),
      addressRegion: listing.state || "Bihar",
      ...(listing.pincode ? { postalCode: listing.pincode } : {}),
      addressCountry: "IN",
    };
  }
  if (listing.phone) data.telephone = listing.phone;
  if (listing.email) data.email = listing.email;
  if (listing.website) data.sameAs = [listing.website];
  if (listing.categories && listing.categories.length > 0) {
    data.knowsAbout = listing.categories;
  }
  if (openingHours.length > 0) data.openingHoursSpecification = openingHours;
  if (listing.rating && listing.rating.count > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(listing.rating.value.toFixed(2)),
      reviewCount: listing.rating.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return data;
}

export type JobLdInput = {
  title: string;
  slug: string;
  description?: string | null;
  skills_required?: string | null;
  experience?: string | null;
  location?: string | null;
  positions?: number | null;
  job_status?: string | null;
  created_at: string | Date;
  posted_by?: string | null;
};

export function jobPostingLd(job: JobLdInput) {
  const datePosted = new Date(job.created_at);
  const validThrough = new Date(datePosted.getTime() + 90 * 24 * 60 * 60 * 1000);
  const descParts = [job.description, job.skills_required && `Skills required: ${job.skills_required}`]
    .filter(Boolean)
    .join("\n\n");

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: descParts || job.title,
    datePosted: datePosted.toISOString(),
    validThrough: validThrough.toISOString(),
    employmentType: "FULL_TIME",
    directApply: true,
    url: absoluteUrl(`/jobs/${job.slug}`),
    ...(job.experience ? { experienceRequirements: job.experience } : {}),
    ...(job.positions ? { totalJobOpenings: job.positions } : {}),
    hiringOrganization: {
      "@type": "Organization",
      name: job.posted_by || SITE_NAME,
      sameAs: SITE_URL,
      logo: LOGO_URL,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        ...(job.location ? { addressLocality: job.location } : {}),
        addressRegion: "Bihar",
        addressCountry: "IN",
      },
    },
    applicantLocationRequirements: { "@type": "Country", name: "India" },
  };
}

export function collectionPageLd(name: string, path: string, description?: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: absoluteUrl(path),
    ...(truncate(description, 300) ? { description: truncate(description, 300) } : {}),
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}
