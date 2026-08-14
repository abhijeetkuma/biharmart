import Link from "next/link";
import { notFound } from "next/navigation";
import ShopForm from "@/components/ShopForm";
import type { CityOption, StateOption } from "@/components/CityStateFields";
import { type ShopHours } from "@/lib/shops";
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

export default async function EditShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const [
    shopResult,
    categoriesResult,
    marketsResult,
    mallsResult,
    brandsResult,
    imagesResult,
    hoursResult,
    shopBrandsResult,
    shopCategoriesResult,
    shopMarketsResult,
    shopMallsResult,
    statesResult,
    citiesResult,
  ] = await Promise.all([
    connectionPool.query(
      "select *, brif_description as brief_description, sevices as services, contactperson as contact_person from shops where id = $1",
      [id]
    ),
    connectionPool.query("select id, name from categories order by name"),
    connectionPool.query("select id, name from markets order by name"),
    connectionPool.query("select id, name from malls order by name"),
    connectionPool.query("select id, name from brands order by name"),
    connectionPool.query(
      "select id, image_url, is_primary from shop_images where shop_id = $1 order by is_primary desc, id asc",
      [id]
    ),
    connectionPool.query(
      "select day_of_week, is_closed, opens_at, closes_at from shop_hours where shop_id = $1",
      [id]
    ),
    connectionPool.query("select brand_id from shop_brands where shop_id = $1", [id]),
    connectionPool.query("select category_id from shop_categories where shop_id = $1", [id]),
    connectionPool.query("select market_id from shop_markets where shop_id = $1", [id]),
    connectionPool.query("select mall_id from shop_malls where shop_id = $1", [id]),
    connectionPool.query("select sid, statename from states where status = 'A' order by statename"),
    connectionPool.query("select cid, cityname, stateid from citys where status = 'A' order by cityname"),
  ]);

  const shop = shopResult.rows[0];
  if (!shop) notFound();

  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const malls: Mall[] = mallsResult.rows;
  const brands: Brand[] = brandsResult.rows;
  const images: { id: number; image_url: string; is_primary: boolean }[] = imagesResult.rows;
  const hours: ShopHours[] = hoursResult.rows;
  const brandIds: number[] = shopBrandsResult.rows.map((row: { brand_id: number }) => row.brand_id);
  const categoryIds: number[] = shopCategoriesResult.rows.map((row: { category_id: number }) => row.category_id);
  const marketIds: number[] = shopMarketsResult.rows.map((row: { market_id: number }) => row.market_id);
  const mallIds: number[] = shopMallsResult.rows.map((row: { mall_id: number }) => row.mall_id);
  const states: StateOption[] = statesResult.rows;
  const cities: CityOption[] = citiesResult.rows;

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/shops" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Business Listings
      </Link>
      <div className="flex items-center justify-between mt-2 mb-6">
        <h1 className={pageHeadingClass}>Edit Business Listing</h1>
        <span className="text-sm text-admin-ink-subtle">
          {shop.views_count} view{shop.views_count === 1 ? "" : "s"}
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
                alt={shop.name}
                className="h-20 w-20 object-cover rounded-lg border border-admin-border"
              />
              {image.is_primary && (
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  Primary
                </span>
              )}
              <form
                action={`/api/admin/shop-images/${image.id}`}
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

      <ShopForm
        categories={categories}
        markets={markets}
        malls={malls}
        brands={brands}
        states={states}
        cities={cities}
        action={`/api/admin/shops/${shop.id}`}
        submitLabel="Update Business Listing"
        values={{
          name: shop.name,
          description: shop.description,
          brief_description: shop.brief_description,
          services: shop.services,
          contact_person: shop.contact_person,
          status: shop.status,
          address: shop.address,
          area: shop.area,
          landmark: shop.landmark,
          city: shop.city,
          state: shop.state,
          pincode: shop.pincode,
          phone: shop.phone,
          email: shop.email,
          website: shop.website,
          hours,
          category_ids: categoryIds,
          market_ids: marketIds,
          mall_ids: mallIds,
          brand_ids: brandIds,
          meta_title: shop.meta_title,
          meta_description: shop.meta_description,
          meta_keywords: shop.meta_keywords,
        }}
      />
    </div>
  );
}
