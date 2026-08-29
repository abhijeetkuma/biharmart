import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://biharmart.com").replace(/\/+$/, "");
export const SITE_NAME = "Biharmart";
export const SITE_TAGLINE = "Business Directory for Bihar";
export const SITE_DESCRIPTION =
  "Biharmart is a directory of businesses, shops, offices, markets and malls across Bihar. Find verified contact details, addresses, opening hours, brands and customer reviews.";
export const ORG_EMAIL = "biharmart@gmail.com";
export const ORG_AREA_SERVED = "Bihar, India";

export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}

/** Collapse whitespace and clamp to `max` chars on a word boundary. */
export function truncate(text: string | null | undefined, max: number): string | undefined {
  if (!text) return undefined;
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "") + "…";
}

type BuildMetadataInput = {
  title: string;
  description?: string | null;
  /** Root-relative canonical path, e.g. "/listings/acme". */
  path: string;
  /** Absolute or root-relative image URLs. Falls back to the site default when omitted. */
  images?: (string | null | undefined)[];
  keywords?: string | string[] | null;
  noindex?: boolean;
  type?: "website" | "article" | "profile";
};

/**
 * Builds a consistent Metadata object: canonical URL + Open Graph + Twitter card.
 * `metadataBase` is set on the root layout, so relative `path`/`images` resolve to
 * absolute URLs automatically.
 */
export function buildMetadata({
  title,
  description,
  path,
  images,
  keywords,
  noindex,
  type = "website",
}: BuildMetadataInput): Metadata {
  const desc = truncate(description, 300) || SITE_DESCRIPTION;
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const ogImages = (images ?? []).filter((src): src is string => Boolean(src));
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  return {
    title: { absolute: fullTitle },
    description: desc,
    keywords: keywords || undefined,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_IN",
      url: canonicalPath,
      title: fullTitle,
      description: desc,
      ...(ogImages.length > 0 ? { images: ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      ...(ogImages.length > 0 ? { images: ogImages } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
