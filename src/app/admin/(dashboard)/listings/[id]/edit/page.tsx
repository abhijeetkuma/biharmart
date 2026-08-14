import Link from "next/link";
import { notFound } from "next/navigation";
import ListingForm from "@/components/ListingForm";
import type { CityOption, StateOption } from "@/components/CityStateFields";
import { type ListingHours } from "@/lib/listings";
import connectionPool from "@/lib/db";
import { pageHeadingClass } from "@/lib/adminUi";

type Category = {
  id: number;
  name: string;
};

type Market = {
  id: number;
  name: string;
};

type Mall = {
  id: number;
  name: string;
};

type Brand = {
  id: number;
  name: string;
};

export default async function EditListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const [
    listingResult,
    categoriesResult,
    marketsResult,
    mallsResult,
    brandsResult,
    imagesResult,
    hoursResult,
    listingBrandsResult,
    listingCategoriesResult,
    listingMarketsResult,
    listingMallsResult,
    statesResult,
    citiesResult,
  ] = await Promise.all([
    connectionPool.query(
      "select *, brif_description as brief_description, sevices as services, contactperson as contact_person from listings where id = $1",
      [id]
    ),
    connectionPool.query("select id, name from categories order by name"),
    connectionPool.query("select id, name from markets order by name"),
    connectionPool.query("select id, name from malls order by name"),
    connectionPool.query("select id, name from brands order by name"),
    connectionPool.query(
      "select id, image_url, is_primary from listing_images where listing_id = $1 order by is_primary desc, id asc",
      [id]
    ),
    connectionPool.query(
      "select day_of_week, is_closed, opens_at, closes_at from listing_hours where listing_id = $1",
      [id]
    ),
    connectionPool.query("select brand_id from listing_brands where listing_id = $1", [id]),
    connectionPool.query("select category_id from listing_categories where listing_id = $1", [id]),
    connectionPool.query("select market_id from listing_markets where listing_id = $1", [id]),
    connectionPool.query("select mall_id from listing_malls where listing_id = $1", [id]),
    connectionPool.query("select sid, statename from states where status = 'A' order by statename"),
    connectionPool.query("select cid, cityname, stateid from citys where status = 'A' order by cityname"),
  ]);

  const listing = listingResult.rows[0];
  if (!listing) notFound();

  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const malls: Mall[] = mallsResult.rows;
  const brands: Brand[] = brandsResult.rows;
  const images: { id: number; image_url: string; is_primary: boolean }[] = imagesResult.rows;
  const hours: ListingHours[] = hoursResult.rows;
  const brandIds: number[] = listingBrandsResult.rows.map((row: { brand_id: number }) => row.brand_id);
  const categoryIds: number[] = listingCategoriesResult.rows.map((row: { category_id: number }) => row.category_id);
  const marketIds: number[] = listingMarketsResult.rows.map((row: { market_id: number }) => row.market_id);
  const mallIds: number[] = listingMallsResult.rows.map((row: { mall_id: number }) => row.mall_id);
  const states: StateOption[] = statesResult.rows;
  const cities: CityOption[] = citiesResult.rows;

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/listings" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Business Listings
      </Link>
      <div className="flex items-center justify-between mt-2 mb-6">
        <h1 className={pageHeadingClass}>Edit Business Listing</h1>
        <span className="text-sm text-admin-ink-subtle">
          {listing.views_count} view{listing.views_count === 1 ? "" : "s"}
        </span>
      </div>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}

      {images.length > 0 && (
        <div className="flex gap-3 mb-6 flex-wrap">
          {images.map((image) => (
            <div key={image.id} className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.image_url}
                alt={listing.name}
                className="h-20 w-20 object-cover rounded-lg border border-admin-border"
              />
              {image.is_primary && (
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  Primary
                </span>
              )}
              <form
                action={`/api/admin/listing-images/${image.id}`}
                method="POST"
                className="absolute -top-2 -right-2"
              >
                <button
                  type="submit"
                  aria-label="Delete image"
                  title="Delete image"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#d03b3b] text-white text-xs font-bold shadow hover:opacity-90"
                >
                  &times;
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      <ListingForm
        categories={categories}
        markets={markets}
        malls={malls}
        brands={brands}
        states={states}
        cities={cities}
        action={`/api/admin/listings/${listing.id}`}
        submitLabel="Update Business Listing"
        values={{
          name: listing.name,
          description: listing.description,
          brief_description: listing.brief_description,
          services: listing.services,
          contact_person: listing.contact_person,
          status: listing.status,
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
          category_ids: categoryIds,
          market_ids: marketIds,
          mall_ids: mallIds,
          brand_ids: brandIds,
          meta_title: listing.meta_title,
          meta_description: listing.meta_description,
          meta_keywords: listing.meta_keywords,
        }}
      />
    </div>
  );
}
