import { containerClass, cardClass } from "@/lib/siteUi";
import ShopsGrid from "@/components/ShopsGrid";
import ShopFilters from "@/components/ShopFilters";
import { countShops, fetchShops, type ShopsFilters } from "@/lib/shops";
import connectionPool from "../../../../db";

const INITIAL_PAGE_SIZE = 60;

type Category = { id: number; name: string };
type Market = { id: number; name: string };

export default async function Shops({
  searchParams,
}: {
  searchParams: Promise<ShopsFilters>;
}) {
  const filters = await searchParams;
  const { category, market, pincode, area, landmark } = filters;

  const [{ shops, hasMore }, totalCount, categoriesResult, marketsResult] = await Promise.all([
    fetchShops(filters, INITIAL_PAGE_SIZE, 0),
    countShops(filters),
    connectionPool.query("select id, name from categories where status = 'A' order by name"),
    connectionPool.query("select id, name from markets where status = 'A' order by name"),
  ]);

  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const categoryId = category ? Number(category) : null;
  const marketId = market ? Number(market) : null;
  const hasFilters = Boolean(categoryId || marketId || pincode?.trim() || area?.trim() || landmark?.trim());

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-black">Business Listings</h1>
        <p className="text-sm text-gray-600 mt-1">
          {totalCount} business listing{totalCount === 1 ? "" : "s"}
        </p>
      </div>

      <ShopFilters
        categories={categories}
        markets={markets}
        values={{ category, market, pincode, area, landmark }}
        hasFilters={hasFilters}
      />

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
