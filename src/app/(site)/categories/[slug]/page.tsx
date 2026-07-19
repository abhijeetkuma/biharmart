import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cardClass, containerClass } from "@/lib/siteUi";
import ShopCard, { type ShopCardData } from "@/components/ShopCard";
import connectionPool from "../../../../../db";

async function getCategory(slug: string) {
  const result = await connectionPool.query(
    "select id, name, meta_title, meta_description, meta_keywords from categories where slug = $1",
    [slug]
  );
  return result.rows[0] ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};

  return {
    title: category.meta_title || category.name,
    description: category.meta_description || undefined,
    keywords: category.meta_keywords || undefined,
  };
}

export default async function CategoryShopsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await getCategory(slug);
  if (!category) notFound();

  const shopsResult = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, s.city, s.state, s.phone, c.name as category_name,
      (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from shops s
     left join categories c on c.id = s.category_id
     where s.category_id = $1
     order by s.created_at desc`,
    [category.id]
  );
  const shops: ShopCardData[] = shopsResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <Link href="/categories" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Categories
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-black">{category.name}</h1>
        <p className="text-sm text-gray-600 mt-1">
          {shops.length} shop{shops.length === 1 ? "" : "s"} in this category
        </p>
      </div>

      {shops.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No shops in this category yet.</div>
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
