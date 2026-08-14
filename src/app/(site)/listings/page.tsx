import { containerClass, cardClass } from "@/lib/siteUi";
import ListingsGrid from "@/components/ListingsGrid";
import ListingFilters from "@/components/ListingFilters";
import AdvertisementBanner from "@/components/AdvertisementBanner";
import { countListings, fetchListings, type ListingsFilters } from "@/lib/listings";
import connectionPool from "../../../../db";

const INITIAL_PAGE_SIZE = 60;

type Category = { id: number; name: string };
type Market = { id: number; name: string };
type Mall = { id: number; name: string };

export default async function Listings({
  searchParams,
}: {
  searchParams: Promise<ListingsFilters>;
}) {
  const filters = await searchParams;
  const { category, market, mall, pincode, area, landmark } = filters;

  const [{ listings, hasMore }, totalCount, categoriesResult, marketsResult, mallsResult] = await Promise.all([
    fetchListings(filters, INITIAL_PAGE_SIZE, 0),
    countListings(filters),
    connectionPool.query("select id, name from categories where status = 'A' order by name"),
    connectionPool.query("select id, name from markets where status = 'A' order by name"),
    connectionPool.query("select id, name from malls where status = 'A' order by name"),
  ]);

  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const malls: Mall[] = mallsResult.rows;
  const categoryId = category ? Number(category) : null;
  const marketId = market ? Number(market) : null;
  const mallId = mall ? Number(mall) : null;
  const hasFilters = Boolean(
    categoryId || marketId || mallId || pincode?.trim() || area?.trim() || landmark?.trim()
  );

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Business Listings</h1>
        <p className="text-sm text-gray-600 mt-1">
          {totalCount} business listing{totalCount === 1 ? "" : "s"}
        </p>
      </div>

      <ListingFilters
        categories={categories}
        markets={markets}
        malls={malls}
        values={{ category, market, mall, pincode, area, landmark }}
        hasFilters={hasFilters}
      />

      <div className="mb-6">
        <AdvertisementBanner position="listings_page" wrap={false} />
      </div>

      {listings.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>
          {hasFilters ? "No business listings match these filters." : "No business listings added yet."}
        </div>
      ) : (
        <ListingsGrid initialListings={listings} initialHasMore={hasMore} filters={filters} />
      )}
    </div>
  );
}
