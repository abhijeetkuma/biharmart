import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { badgeClass, cardClass, containerClass } from "@/lib/siteUi";
import ShopViewTracker from "@/components/ShopViewTracker";
import connectionPool from "../../../../../db";

type Shop = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  email: string | null;
  opening_time: string | null;
  closing_time: string | null;
  days_open: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  category_name: string | null;
  views_count: number;
};

type ShopImage = {
  id: number;
  image_url: string;
  is_primary: boolean;
};

async function getShop(slug: string) {
  const result = await connectionPool.query(
    `select s.*, c.name as category_name
     from shops s
     left join categories c on c.id = s.category_id
     where s.slug = $1`,
    [slug]
  );
  return (result.rows[0] as Shop) ?? null;
}

function formatTime(value: string | null) {
  return value ? value.slice(0, 5) : null;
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
    description: shop.meta_description || shop.description || undefined,
    keywords: shop.meta_keywords || undefined,
  };
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={`${cardClass} p-5`}>
      <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-600 mb-2">{title}</h2>
      {children}
    </div>
  );
}

export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shop = await getShop(slug);
  if (!shop) notFound();

  const imagesResult = await connectionPool.query(
    "select id, image_url, is_primary from shop_images where shop_id = $1 order by is_primary desc, id asc",
    [shop.id]
  );
  const images: ShopImage[] = imagesResult.rows;

  const openingTime = formatTime(shop.opening_time);
  const closingTime = formatTime(shop.closing_time);

  return (
    <div className={`${containerClass} py-10 sm:py-14 max-w-3xl`}>
      <ShopViewTracker slug={shop.slug} />
      <Link href="/shops" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Shops
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4 flex-wrap">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-black">{shop.name}</h1>
        {shop.category_name && <span className={badgeClass}>{shop.category_name}</span>}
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

      {shop.description && (
        <p className="mt-6 text-black leading-relaxed">{shop.description}</p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <InfoCard title="Location">
          <p className="text-sm text-black">
            {[shop.address, shop.city, shop.state, shop.pincode].filter(Boolean).join(", ") || "-"}
          </p>
        </InfoCard>

        <InfoCard title="Contact">
          <p className="text-sm text-black">{shop.phone || "-"}</p>
          <p className="text-sm text-black">{shop.email || "-"}</p>
        </InfoCard>

        {(openingTime || closingTime || shop.days_open) && (
          <InfoCard title="Hours">
            {(openingTime || closingTime) && (
              <p className="text-sm text-black">
                {openingTime ?? "-"} - {closingTime ?? "-"}
              </p>
            )}
            {shop.days_open && <p className="text-sm text-black">{shop.days_open}</p>}
          </InfoCard>
        )}
      </div>
    </div>
  );
}
