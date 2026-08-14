import { containerClass, cardClass } from "@/lib/siteUi";
import ShopsGrid from "@/components/ShopsGrid";
import ShopFilters from "@/components/ShopFilters";
import AdvertisementBanner from "@/components/AdvertisementBanner";
import { countShops, fetchShops, type ShopsFilters } from "@/lib/shops";
import connectionPool from "../../../../db";

const INITIAL_PAGE_SIZE = 60;

type Category = { id: number; name: string };
type Market = { id: number; name: string };
type Mall = { id: number; name: string };

export default async function Shops({
  searchParams,
}: {
  searchParams: Promise<ShopsFilters>;
}) {
  const filters = await searchParams;
  const { category, market, mall, pincode, area, landmark } = filters;

  const [{ shops, hasMore }, totalCount, categoriesResult, marketsResult, mallsResult] = await Promise.all([
    fetchShops(filters, INITIAL_PAGE_SIZE, 0),
    countShops(filters),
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

      <ShopFilters
        categories={categories}
        markets={markets}
        malls={malls}
        values={{ category, market, mall, pincode, area, landmark }}
        hasFilters={hasFilters}
      />

      <div className="mb-6">
        <AdvertisementBanner position="shops_listing" wrap={false} />
      </div>

      {shops.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>
          {hasFilters ? "No business listings match these filters." : "No business listings added yet."}
        </div>
      ) : (
        <ShopsGrid initialShops={shops} initialHasMore={hasMore} filters={filters} />
      )}
    </div>
  );
}
