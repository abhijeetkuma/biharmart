import Link from "next/link";
import ListingForm from "@/components/ListingForm";
import type { CityOption, StateOption } from "@/components/CityStateFields";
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

export default async function NewListingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const [categoriesResult, marketsResult, mallsResult, brandsResult, statesResult, citiesResult] = await Promise.all([
    connectionPool.query("select id, name from categories order by name"),
    connectionPool.query("select id, name from markets order by name"),
    connectionPool.query("select id, name from malls order by name"),
    connectionPool.query("select id, name from brands order by name"),
    connectionPool.query("select sid, statename from states where status = 'A' order by statename"),
    connectionPool.query("select cid, cityname, stateid from citys where status = 'A' order by cityname"),
  ]);
  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const malls: Mall[] = mallsResult.rows;
  const brands: Brand[] = brandsResult.rows;
  const states: StateOption[] = statesResult.rows;
  const cities: CityOption[] = citiesResult.rows;

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/listings" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Business Listings
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Add New Business Listing</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      <ListingForm
        categories={categories}
        markets={markets}
        malls={malls}
        brands={brands}
        states={states}
        cities={cities}
        action="/api/admin/listings"
        submitLabel="Save Business Listing"
      />
    </div>
  );
}
