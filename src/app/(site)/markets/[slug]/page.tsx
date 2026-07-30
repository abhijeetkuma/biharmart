import Link from "next/link";
import { notFound } from "next/navigation";
import { cardClass, containerClass } from "@/lib/siteUi";
import ShopCard, { type ShopCardData } from "@/components/ShopCard";
import { CITY_JOIN_SQL, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/shops";
import connectionPool from "../../../../../db";

export default async function MarketShopsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const marketResult = await connectionPool.query("select id, name from markets where slug = $1", [slug]);
  const market = marketResult.rows[0];
  if (!market) notFound();

  const shopsResult = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
      (select string_agg(c.name, ', ' order by c.name)
       from shop_categories sc join categories c on c.id = sc.category_id
       where sc.shop_id = s.id) as category_names,
      (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from shops s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     join shop_markets sm on sm.shop_id = s.id and sm.market_id = $1
     where s.status = 'A'
     order by s.created_at desc`,
    [market.id]
  );
  const shops: ShopCardData[] = shopsResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <Link href="/markets" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Markets
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-black">{market.name}</h1>
        <p className="text-sm text-gray-600 mt-1">
          {shops.length} business listing{shops.length === 1 ? "" : "s"} in this market
        </p>
      </div>

      {shops.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No business listings in this market yet.</div>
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
