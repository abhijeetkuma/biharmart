import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { badgeClass, containerClass } from "@/lib/siteUi";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import ListingViewTracker from "@/components/ListingViewTracker";
import ListingDetailTabs from "@/components/ListingDetailTabs";
import EnquiryModal from "@/components/EnquiryModal";
import ReviewsSection from "@/components/ReviewsSection";
import { listingLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/site";
import {
  stripHtml,
  CITY_JOIN_SQL,
  CITY_SELECT_SQL,
  STATE_JOIN_SQL,
  STATE_SELECT_SQL,
  type ListingHours,
} from "@/lib/listings";
import connectionPool from "../../../../../db";

type Listing = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  brief_description: string | null;
  services: string | null;
  contact_person: string | null;
  address: string | null;
  area: string | null;
  landmark: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  views_count: number;
  primary_image: string | null;
  rating_avg: number | null;
  rating_count: number;
};

type ListingImage = {
  id: number;
  image_url: string;
  is_primary: boolean;
};

async function getListing(slug: string) {
  const result = await connectionPool.query(
    `select s.*, s.brif_description as brief_description, s.sevices as services, s.contactperson as contact_person,
       ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL},
       (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image,
       (select avg(rating)::float from reviews r where r.listing_id = s.id and r.status = 'A') as rating_avg,
       (select count(*)::int from reviews r where r.listing_id = s.id and r.status = 'A') as rating_count
     from listings s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     where s.slug = $1 and s.status = 'A'`,
    [slug]
  );
  return (result.rows[0] as Listing) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing) return {};

  const location = [listing.area, listing.city, listing.state].filter(Boolean).join(", ");

  return buildMetadata({
    title: listing.meta_title || (location ? `${listing.name} — ${location}` : listing.name),
    description:
      listing.meta_description ||
      listing.brief_description ||
      stripHtml(listing.description) ||
      `${listing.name}${location ? ` in ${location}` : ""}. Find address, contact number, opening hours and reviews on Biharmart.`,
    keywords: listing.meta_keywords,
    path: `/listings/${slug}`,
    images: [listing.primary_image],
    type: "profile",
  });
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing) notFound();

  const [imagesResult, hoursResult, brandsResult, categoriesResult] = await Promise.all([
    connectionPool.query(
      "select id, image_url, is_primary from listing_images where listing_id = $1 order by is_primary desc, id asc",
      [listing.id]
    ),
    connectionPool.query(
      "select day_of_week, is_closed, opens_at, closes_at from listing_hours where listing_id = $1",
      [listing.id]
    ),
    connectionPool.query(
      `select b.id, b.name from listing_brands sb join brands b on b.id = sb.brand_id where sb.listing_id = $1 order by b.name`,
      [listing.id]
    ),
    connectionPool.query(
      `select c.id, c.name from listing_categories sc join categories c on c.id = sc.category_id where sc.listing_id = $1 order by c.name`,
      [listing.id]
    ),
  ]);
  const images: ListingImage[] = imagesResult.rows;
  const hours: ListingHours[] = hoursResult.rows;
  const brands: { id: number; name: string }[] = brandsResult.rows;
  const categories: { id: number; name: string }[] = categoriesResult.rows;

  const structuredData = listingLd({
    name: listing.name,
    slug: listing.slug,
    description: listing.brief_description || stripHtml(listing.description),
    address: listing.address,
    area: listing.area,
    landmark: listing.landmark,
    city: listing.city,
    state: listing.state,
    pincode: listing.pincode,
    phone: listing.phone,
    email: listing.email,
    website: listing.website,
    images: images.map((image) => image.image_url),
    categories: categories.map((category) => category.name),
    hours,
    rating:
      listing.rating_count > 0 && listing.rating_avg != null
        ? { value: listing.rating_avg, count: listing.rating_count }
        : null,
  });

  return (
    <div className={`${containerClass} py-10 sm:py-14 max-w-3xl`}>
      <JsonLd data={structuredData} />
      <ListingViewTracker slug={listing.slug} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Business Listings", href: "/listings" },
          ...(categories[0]
            ? [{ label: categories[0].name, href: `/listings?category=${categories[0].id}` }]
            : []),
          { label: listing.name },
        ]}
      />

      <div className="mt-4 flex items-start justify-between gap-4 flex-wrap">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FFAB00]">{listing.name}</h1>
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/listings?category=${category.id}`}
                className={`${badgeClass} hover:bg-gray-200 transition-colors`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <p className="mt-1 text-xs text-gray-500">
        {listing.views_count} view{listing.views_count === 1 ? "" : "s"}
      </p>

      {images.length > 0 && (
        <div className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[0].image_url}
            alt={listing.name}
            className="h-56 sm:h-72 md:h-96 w-full object-cover rounded-xl border border-gray-200"
          />

          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {images.slice(1).map((image) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={image.id}
                  src={image.image_url}
                  alt={listing.name}
                  className="aspect-square w-full object-cover rounded-lg border border-gray-200"
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ListingDetailTabs
        listing={{
          description: listing.description,
          briefDescription: listing.brief_description,
          services: listing.services,
          contactPerson: listing.contact_person,
          categories,
          address: listing.address,
          area: listing.area,
          landmark: listing.landmark,
          city: listing.city,
          state: listing.state,
          pincode: listing.pincode,
          phone: listing.phone,
          email: listing.email,
          website: listing.website,
          hours,
          brands,
        }}
        reviews={<ReviewsSection listingId={listing.id} slug={listing.slug} />}
      />

      <div className="mt-8">
        <EnquiryModal slug={listing.slug} listingName={listing.name} />
      </div>
    </div>
  );
}
