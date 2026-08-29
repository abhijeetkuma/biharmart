import type { Metadata } from "next";
import Link from "next/link";
import { cardClass, containerClass } from "@/lib/siteUi";
import { buildMetadata } from "@/lib/site";
import connectionPool from "../../../../db";

export const metadata: Metadata = buildMetadata({
  title: "Brands & Authorised Dealers in Bihar",
  description:
    "Find authorised dealers, distributors and outlets for popular brands across Bihar. Browse by brand to see the businesses that stock or service it.",
  path: "/brands",
});

type Brand = {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  listing_count: number;
};

export default async function Brands() {
  const result = await connectionPool.query(`
    select b.id, b.name, b.slug, b.image, count(distinct sb.listing_id)::int as listing_count
    from brands b
    left join listing_brands sb on sb.brand_id = b.id
    where b.status = 'A'
    group by b.id, b.name, b.slug, b.image
    order by b.name
  `);
  const brands: Brand[] = result.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Brands</h1>
        <p className="text-sm text-gray-600 mt-1">
          {brands.length} brand{brands.length === 1 ? "" : "s"}
        </p>
      </div>

      {brands.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No brands added yet.</div>
      ) : (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className={`${cardClass} flex flex-col items-center gap-3 px-4 py-6 text-center hover:border-gray-400 hover:shadow-sm transition-all`}
            >
              {brand.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={brand.image} alt={brand.name} className="h-12 w-12 rounded object-cover" />
              ) : (
                <div className="h-12 w-12 rounded bg-gray-100" />
              )}
              <div>
                <p className="font-medium text-black">{brand.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {brand.listing_count} listing{brand.listing_count === 1 ? "" : "s"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
