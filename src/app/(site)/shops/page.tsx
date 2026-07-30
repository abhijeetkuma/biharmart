import { cardClass, containerClass } from "@/lib/siteUi";
import ShopCard, { type ShopCardData } from "@/components/ShopCard";
import ShopFilters from "@/components/ShopFilters";
import { CITY_JOIN_SQL, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/shops";
import connectionPool from "../../../../db";

type Category = { id: number; name: string };
type Market = { id: number; name: string };

type ShopsSearchParams = {
  category?: string;
  market?: string;
  pincode?: string;
  area?: string;
  landmark?: string;
};

export default async function Shops({
  searchParams,
}: {
  searchParams: Promise<ShopsSearchParams>;
}) {
  const { category, market, pincode, area, landmark } = await searchParams;

  const conditions: string[] = ["s.status = 'A'"];
  const params: (string | number)[] = [];

  const categoryId = category ? Number(category) : null;
  if (categoryId) {
    params.push(categoryId);
    conditions.push(
      `exists (select 1 from shop_categories sc where sc.shop_id = s.id and sc.category_id = $${params.length})`
    );
  }

  const marketId = market ? Number(market) : null;
  if (marketId) {
    params.push(marketId);
    conditions.push(
      `exists (select 1 from shop_markets sm where sm.shop_id = s.id and sm.market_id = $${params.length})`
    );
  }

  if (pincode?.trim()) {
    params.push(`%${pincode.trim()}%`);
    conditions.push(`s.pincode ilike $${params.length}`);
  }

  if (area?.trim()) {
    params.push(`%${area.trim()}%`);
    conditions.push(`s.area ilike $${params.length}`);
  }

  if (landmark?.trim()) {
    params.push(`%${landmark.trim()}%`);
    conditions.push(`s.landmark ilike $${params.length}`);
  }

  const [shopsResult, categoriesResult, marketsResult] = await Promise.all([
    connectionPool.query(
      `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
        (select string_agg(c.name, ', ' order by c.name)
         from shop_categories sc join categories c on c.id = sc.category_id
         where sc.shop_id = s.id) as category_names,
        (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image
       from shops s
       ${CITY_JOIN_SQL}
       ${STATE_JOIN_SQL}
       where ${conditions.join(" and ")}
       order by s.created_at desc`,
      params
    ),
    connectionPool.query("select id, name from categories where status = 'A' order by name"),
    connectionPool.query("select id, name from markets where status = 'A' order by name"),
  ]);

  const shops: ShopCardData[] = shopsResult.rows;
  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const hasFilters = Boolean(categoryId || marketId || pincode?.trim() || area?.trim() || landmark?.trim());

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-black">Business Listings</h1>
        <p className="text-sm text-gray-600 mt-1">
          {shops.length} business listing{shops.length === 1 ? "" : "s"}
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
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      )}
    </div>
  );
}
