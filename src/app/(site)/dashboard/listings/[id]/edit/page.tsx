import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import ListingFormWizard from "@/components/ListingFormWizard";
import type { CityOption, StateOption } from "@/components/CityStateFields";
import { type ListingHours } from "@/lib/listings";
import { containerClass } from "@/lib/siteUi";
import connectionPool from "../../../../../../../db";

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

export default async function EditDashboardListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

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
  if (!listing || listing.user_id !== session.userId) notFound();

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
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard" className="text-sm text-black hover:underline">
          &larr; Back to My Business Listings
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-6">Edit Business Listing</h1>
        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 mb-4">{error}</p>
        )}

        {images.length > 0 && (
          <div className="flex gap-3 mb-6 flex-wrap">
            {images.map((image) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={image.id}
                src={image.image_url}
                alt={listing.name}
                className="h-20 w-20 object-cover rounded-lg border border-gray-200"
              />
            ))}
          </div>
        )}

        <ListingFormWizard
          categories={categories}
          markets={markets}
          malls={malls}
          brands={brands}
          states={states}
          cities={cities}
          action={`/api/dashboard/listings/${listing.id}`}
          submitLabel="Update Business Listing"
          showStatus={false}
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
    </div>
  );
}
