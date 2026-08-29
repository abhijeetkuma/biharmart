import type { Metadata } from "next";
import Link from "next/link";
import { badgeClass, cardClass, containerClass, inputClass, primaryButtonClass } from "@/lib/siteUi";
import ListingCard, { type ListingCardData } from "@/components/ListingCard";
import { buildMetadata } from "@/lib/site";
import { logSearch } from "@/lib/search";

export const metadata: Metadata = buildMetadata({
  title: "Search Biharmart",
  description: "Search businesses, categories, markets and brands across Bihar.",
  path: "/search",
  noindex: true,
});
import { CITY_JOIN_SQL, CITY_NAME_EXPR, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/listings";
import connectionPool from "../../../../db";

type CategoryResult = { id: number; name: string; slug: string };
type MarketResult = { id: number; name: string; slug: string; city: string | null };
type BrandResult = { id: number; name: string; slug: string; image: string | null };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  let listings: ListingCardData[] = [];
  let categories: CategoryResult[] = [];
  let markets: MarketResult[] = [];
  let brands: BrandResult[] = [];

  if (query) {
    await logSearch(query);

    const like = `%${query}%`;
    const [listingsResult, categoriesResult, marketsResult, brandsResult] = await Promise.all([
      connectionPool.query(
        `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
          (select string_agg(c.name, ', ' order by c.name)
           from listing_categories sc join categories c on c.id = sc.category_id
           where sc.listing_id = s.id) as category_names,
          (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image
         from listings s
         ${CITY_JOIN_SQL}
         ${STATE_JOIN_SQL}
         where s.status = 'A' and (s.name ilike $1 or s.description ilike $1 or s.address ilike $1 or ${CITY_NAME_EXPR} ilike $1)
         order by s.views_count desc, s.created_at desc
         limit 24`,
        [like]
      ),
      connectionPool.query(
        "select id, name, slug from categories where status = 'A' and name ilike $1 order by name limit 12",
        [like]
      ),
      connectionPool.query(
        "select id, name, slug, city from markets where status = 'A' and name ilike $1 order by name limit 12",
        [like]
      ),
      connectionPool.query(
        "select id, name, slug, image from brands where status = 'A' and name ilike $1 order by name limit 12",
        [like]
      ),
    ]);

    listings = listingsResult.rows;
    categories = categoriesResult.rows;
    markets = marketsResult.rows;
    brands = brandsResult.rows;
  }

  const totalResults = listings.length + categories.length + markets.length + brands.length;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Search</h1>
        <form action="/search" method="GET" className="mt-4 flex gap-2 max-w-xl">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search business listings, categories, markets..."
            className={inputClass}
          />
          <button type="submit" className={primaryButtonClass}>
            Search
          </button>
        </form>
        {query && (
          <p className="text-sm text-gray-600 mt-3">
            {totalResults} result{totalResults === 1 ? "" : "s"} for &ldquo;{query}&rdquo;
          </p>
        )}
      </div>

      {!query && <div className={`${cardClass} p-12 text-center text-gray-600`}>Enter a search term above.</div>}

      {query && totalResults === 0 && (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No results found for &ldquo;{query}&rdquo;.</div>
      )}

      {categories.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-3">Categories</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link key={category.id} href={`/categories/${category.slug}`} className={`${badgeClass} hover:bg-gray-200`}>
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {markets.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-3">Markets</h2>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {markets.map((market) => (
              <Link
                key={market.id}
                href={`/markets/${market.slug}`}
                className={`${cardClass} p-4 hover:shadow-md hover:border-gray-400 transition-all`}
              >
                <p className="font-semibold text-black">{market.name}</p>
                {market.city && <p className="text-sm text-gray-600 mt-1">{market.city}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}

      {brands.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-3">Brands</h2>
          <div className="flex flex-wrap gap-3">
            {brands.map((brand) => (
              <span key={brand.id} className={`${badgeClass} gap-2`}>
                {brand.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={brand.image} alt={brand.name} className="h-5 w-5 rounded object-cover" />
                )}
                {brand.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {listings.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-3">Business Listings</h2>
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
