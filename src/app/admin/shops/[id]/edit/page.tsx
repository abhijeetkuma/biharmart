import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import ShopForm from "@/components/ShopForm";
import type { CityOption, StateOption } from "@/components/CityStateFields";
import { type ShopHours } from "@/lib/shops";
import connectionPool from "../../../../../../db";

type Category = {
  id: number;
  name: string;
};

type Market = {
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
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const { error } = await searchParams;

  const [
    shopResult,
    categoriesResult,
    marketsResult,
    brandsResult,
    imagesResult,
    hoursResult,
    shopBrandsResult,
    shopCategoriesResult,
    shopMarketsResult,
    statesResult,
    citiesResult,
  ] = await Promise.all([
    connectionPool.query(
      "select *, brif_description as brief_description, sevices as services, contactperson as contact_person from shops where id = $1",
      [id]
    ),
    connectionPool.query("select id, name from categories order by name"),
    connectionPool.query("select id, name from markets order by name"),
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
    connectionPool.query("select sid, statename from states where status = 'A' order by statename"),
    connectionPool.query("select cid, cityname, stateid from citys where status = 'A' order by cityname"),
  ]);

  const shop = shopResult.rows[0];
  if (!shop) notFound();

  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const brands: Brand[] = brandsResult.rows;
  const images: { id: number; image_url: string; is_primary: boolean }[] = imagesResult.rows;
  const hours: ShopHours[] = hoursResult.rows;
  const brandIds: number[] = shopBrandsResult.rows.map((row: { brand_id: number }) => row.brand_id);
  const categoryIds: number[] = shopCategoriesResult.rows.map((row: { category_id: number }) => row.category_id);
  const marketIds: number[] = shopMarketsResult.rows.map((row: { market_id: number }) => row.market_id);
  const states: StateOption[] = statesResult.rows;
  const cities: CityOption[] = citiesResult.rows;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/admin/shops" className="text-sm text-violet-600 hover:underline">
            &larr; Back to Business Listings
          </Link>
          <div className="flex items-center justify-between mt-2 mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Edit Business Listing</h1>
            <span className="text-sm text-slate-500">
              {shop.views_count} view{shop.views_count === 1 ? "" : "s"}
            </span>
          </div>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
          )}

          {images.length > 0 && (
            <div className="flex gap-3 mb-6 flex-wrap">
              {images.map((image) => (
                <div key={image.id} className="relative group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.image_url}
                    alt={shop.name}
                    className="h-20 w-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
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
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white text-xs font-bold shadow hover:bg-red-500"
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
              brand_ids: brandIds,
              meta_title: shop.meta_title,
              meta_description: shop.meta_description,
              meta_keywords: shop.meta_keywords,
            }}
          />
        </div>
      </main>
    </div>
  );
}
