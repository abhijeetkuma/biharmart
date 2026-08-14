import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cardClass, containerClass } from "@/lib/siteUi";
import ListingCard, { type ListingCardData } from "@/components/ListingCard";
import { CITY_JOIN_SQL, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/listings";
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

export default async function CategoryListingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await getCategory(slug);
  if (!category) notFound();

  const listingsResult = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
      (select string_agg(c.name, ', ' order by c.name)
       from listing_categories sc2 join categories c on c.id = sc2.category_id
       where sc2.listing_id = s.id) as category_names,
      (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from listings s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     join listing_categories sc on sc.listing_id = s.id and sc.category_id = $1
     where s.status = 'A'
     order by s.created_at desc`,
    [category.id]
  );
  const listings: ListingCardData[] = listingsResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <Link href="/categories" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Categories
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">{category.name}</h1>
        <p className="text-sm text-gray-600 mt-1">
          {listings.length} business listing{listings.length === 1 ? "" : "s"} in this category
        </p>
      </div>

      {listings.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No business listings in this category yet.</div>
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
