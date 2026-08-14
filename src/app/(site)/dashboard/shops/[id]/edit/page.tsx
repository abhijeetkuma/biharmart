import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import ShopFormWizard from "@/components/ShopFormWizard";
import type { CityOption, StateOption } from "@/components/CityStateFields";
import { type ShopHours } from "@/lib/shops";
import { containerClass } from "@/lib/siteUi";
import connectionPool from "../../../../../../../db";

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

export default async function EditDashboardShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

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
  if (!shop || shop.user_id !== session.userId) notFound();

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
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard" className="text-sm text-black hover:underline">
          &larr; Back to My Business Listings
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-6">Edit Business Listing</h1>
        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 mb-4">{error}</p>
        )}

        {images.length > 0 && (
          <div className="flex gap-3 mb-6 flex-wrap">
            {images.map((image) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={image.id}
                src={image.image_url}
                alt={shop.name}
                className="h-20 w-20 object-cover rounded-lg border border-gray-200"
              />
            ))}
          </div>
        )}

        <ShopFormWizard
          categories={categories}
          markets={markets}
          malls={malls}
          brands={brands}
          states={states}
          cities={cities}
          action={`/api/dashboard/shops/${shop.id}`}
          submitLabel="Update Business Listing"
          showStatus={false}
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
    </div>
  );
}
