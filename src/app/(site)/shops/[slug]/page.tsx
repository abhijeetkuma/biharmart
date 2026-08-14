import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { badgeClass, containerClass } from "@/lib/siteUi";
import ShopViewTracker from "@/components/ShopViewTracker";
import ShopDetailTabs from "@/components/ShopDetailTabs";
import EnquiryModal from "@/components/EnquiryModal";
import ReviewsSection from "@/components/ReviewsSection";
import {
  stripHtml,
  CITY_JOIN_SQL,
  CITY_SELECT_SQL,
  STATE_JOIN_SQL,
  STATE_SELECT_SQL,
  type ShopHours,
} from "@/lib/shops";
import connectionPool from "../../../../../db";

type Shop = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  brief_description: string | null;
  services: string | null;
  contact_person: string | null;
  address: string | null;
  area: string | null;
  landmark: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  views_count: number;
};

type ShopImage = {
  id: number;
  image_url: string;
  is_primary: boolean;
};

async function getShop(slug: string) {
  const result = await connectionPool.query(
    `select s.*, s.brif_description as brief_description, s.sevices as services, s.contactperson as contact_person,
       ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}
     from shops s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     where s.slug = $1 and s.status = 'A'`,
    [slug]
  );
  return (result.rows[0] as Shop) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getShop(slug);
  if (!shop) return {};

  return {
    title: shop.meta_title || shop.name,
    description: shop.meta_description || shop.brief_description || stripHtml(shop.description) || undefined,
    keywords: shop.meta_keywords || undefined,
  };
}

export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shop = await getShop(slug);
  if (!shop) notFound();

  const [imagesResult, hoursResult, brandsResult, categoriesResult] = await Promise.all([
    connectionPool.query(
      "select id, image_url, is_primary from shop_images where shop_id = $1 order by is_primary desc, id asc",
      [shop.id]
    ),
    connectionPool.query(
      "select day_of_week, is_closed, opens_at, closes_at from shop_hours where shop_id = $1",
      [shop.id]
    ),
    connectionPool.query(
      `select b.id, b.name from shop_brands sb join brands b on b.id = sb.brand_id where sb.shop_id = $1 order by b.name`,
      [shop.id]
    ),
    connectionPool.query(
      `select c.id, c.name from shop_categories sc join categories c on c.id = sc.category_id where sc.shop_id = $1 order by c.name`,
      [shop.id]
    ),
  ]);
  const images: ShopImage[] = imagesResult.rows;
  const hours: ShopHours[] = hoursResult.rows;
  const brands: { id: number; name: string }[] = brandsResult.rows;
  const categories: { id: number; name: string }[] = categoriesResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14 max-w-3xl`}>
      <ShopViewTracker slug={shop.slug} />
      <Link href="/shops" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Business Listings
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4 flex-wrap">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FFAB00]">{shop.name}</h1>
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shops?category=${category.id}`}
                className={`${badgeClass} hover:bg-gray-200 transition-colors`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <p className="mt-1 text-xs text-gray-500">
        {shop.views_count} view{shop.views_count === 1 ? "" : "s"}
      </p>

      {images.length > 0 && (
        <div className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[0].image_url}
            alt={shop.name}
            className="h-56 sm:h-72 md:h-96 w-full object-cover rounded-xl border border-gray-200"
          />

          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {images.slice(1).map((image) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={image.id}
                  src={image.image_url}
                  alt={shop.name}
                  className="aspect-square w-full object-cover rounded-lg border border-gray-200"
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ShopDetailTabs
        shop={{
          description: shop.description,
          briefDescription: shop.brief_description,
          services: shop.services,
          contactPerson: shop.contact_person,
          categories,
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
          brands,
        }}
        reviews={<ReviewsSection shopId={shop.id} slug={shop.slug} />}
      />

      <div className="mt-8">
        <EnquiryModal slug={shop.slug} shopName={shop.name} />
      </div>
    </div>
  );
}
