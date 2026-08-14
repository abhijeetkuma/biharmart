import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import ListingFormWizard from "@/components/ListingFormWizard";
import type { CityOption, StateOption } from "@/components/CityStateFields";
import { containerClass } from "@/lib/siteUi";
import connectionPool from "../../../../../../db";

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

export default async function NewDashboardListingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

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
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard" className="text-sm text-black hover:underline">
          &larr; Back to My Business Listings
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-2">Add New Business Listing</h1>
        <p className="text-sm text-gray-600 mb-6">
          Your business listing will be reviewed by an admin before it appears publicly.
        </p>
        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 mb-4">{error}</p>
        )}
        <ListingFormWizard
          categories={categories}
          markets={markets}
          malls={malls}
          brands={brands}
          states={states}
          cities={cities}
          action="/api/dashboard/listings"
          submitLabel="Submit Business Listing"
          showStatus={false}
        />
      </div>
    </div>
  );
}
