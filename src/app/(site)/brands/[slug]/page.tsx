import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cardClass, containerClass } from "@/lib/siteUi";
import ListingCard, { type ListingCardData } from "@/components/ListingCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { itemListLd } from "@/lib/jsonld";
import { absoluteUrl, buildMetadata, SITE_URL } from "@/lib/site";
import { CITY_JOIN_SQL, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/listings";
import connectionPool from "../../../../../db";

async function getBrand(slug: string) {
  const result = await connectionPool.query(
    "select id, name, image, about, meta_title, meta_description, meta_keywords from brands where slug = $1",
    [slug]
  );
  return result.rows[0] ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (!brand) return {};

  return buildMetadata({
    title: brand.meta_title || `${brand.name} Dealers & Outlets in Bihar`,
    description:
      brand.meta_description ||
      brand.about ||
      `Find authorised ${brand.name} dealers, showrooms and service outlets across Bihar on Biharmart, with addresses and contact details.`,
    keywords: brand.meta_keywords,
    path: `/brands/${slug}`,
    images: [brand.image],
  });
}

export default async function BrandListingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const brand = await getBrand(slug);
  if (!brand) notFound();

  const listingsResult = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
      (select string_agg(c.name, ', ' order by c.name)
       from listing_categories sc2 join categories c on c.id = sc2.category_id
       where sc2.listing_id = s.id) as category_names,
      (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from listings s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     join listing_brands sb on sb.listing_id = s.id and sb.brand_id = $1
     where s.status = 'A'
     order by s.created_at desc`,
    [brand.id]
  );
  const listings: ListingCardData[] = listingsResult.rows;

  const brandLd = {
    "@context": "https://schema.org",
    "@type": "Brand",
    "@id": absoluteUrl(`/brands/${slug}`) + "#brand",
    name: brand.name,
    ...(brand.image ? { logo: brand.image.startsWith("http") ? brand.image : absoluteUrl(brand.image) } : {}),
    ...(brand.about ? { description: brand.about } : {}),
    url: absoluteUrl(`/brands/${slug}`),
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <JsonLd
        data={[
          brandLd,
          ...(listings.length > 0
            ? [itemListLd(`${brand.name} dealers in Bihar`, listings.map((l) => `/listings/${l.slug}`))]
            : []),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Brands", href: "/brands" },
          { label: brand.name },
        ]}
      />

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">{brand.name}</h1>
        <p className="text-sm text-gray-600 mt-1">
          {listings.length} business listing{listings.length === 1 ? "" : "s"} for this brand
        </p>
      </div>

      {listings.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No business listings for this brand yet.</div>
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
