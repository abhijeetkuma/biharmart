import type { Metadata } from "next";
import Link from "next/link";
import { cardClass, containerClass } from "@/lib/siteUi";
import { buildMetadata } from "@/lib/site";
import connectionPool from "../../../../db";

export const metadata: Metadata = buildMetadata({
  title: "Business Categories in Bihar",
  description:
    "Browse businesses in Bihar by category — retailers, wholesalers, service providers, healthcare, education, automobiles and more. Each category lists verified businesses with contact details.",
  path: "/categories",
});

type Category = {
  id: number;
  name: string;
  slug: string;
  listing_count: number;
};

export default async function Categories() {
  const result = await connectionPool.query(`
    select c.id, c.name, c.slug, count(distinct sc.listing_id)::int as listing_count
    from categories c
    left join listing_categories sc on sc.category_id = c.id
    group by c.id, c.name, c.slug
    order by c.name
  `);
  const categories: Category[] = result.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Categories</h1>
        <p className="text-sm text-gray-600 mt-1">
          {categories.length} categor{categories.length === 1 ? "y" : "ies"}
        </p>
      </div>

      {categories.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No categories added yet.</div>
      ) : (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className={`${cardClass} px-4 py-6 text-center hover:border-gray-400 hover:shadow-sm transition-all`}
            >
              <p className="font-medium text-black">{category.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                {category.listing_count} listing{category.listing_count <= 1 ? "" : "s"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
