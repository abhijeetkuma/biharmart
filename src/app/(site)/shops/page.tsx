import { cardClass, containerClass } from "@/lib/siteUi";
import ShopCard, { type ShopCardData } from "@/components/ShopCard";
import connectionPool from "../../../../db";

export default async function Shops() {
  const result = await connectionPool.query(`
    select s.id, s.slug, s.name, s.description, s.address, s.city, s.state, s.phone, c.name as category_name,
      (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image
    from shops s
    left join categories c on c.id = s.category_id
    order by s.created_at desc
  `);
  const shops: ShopCardData[] = result.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-black">Shops</h1>
        <p className="text-sm text-gray-600 mt-1">
          {shops.length} shop{shops.length === 1 ? "" : "s"} listed
        </p>
      </div>

      {shops.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No shops added yet.</div>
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
