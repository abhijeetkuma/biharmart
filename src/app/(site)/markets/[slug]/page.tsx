import Link from "next/link";
import { notFound } from "next/navigation";
import { cardClass, containerClass } from "@/lib/siteUi";
import ListingCard, { type ListingCardData } from "@/components/ListingCard";
import { CITY_JOIN_SQL, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/listings";
import connectionPool from "../../../../../db";

export default async function MarketListingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const marketResult = await connectionPool.query(
    "select id, name, banner_image, address, city, state from markets where slug = $1",
    [slug]
  );
  const market = marketResult.rows[0];
  if (!market) notFound();

  const listingsResult = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
      (select string_agg(c.name, ', ' order by c.name)
       from listing_categories sc join categories c on c.id = sc.category_id
       where sc.listing_id = s.id) as category_names,
      (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from listings s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     join listing_markets sm on sm.listing_id = s.id and sm.market_id = $1
     where s.status = 'A'
     order by s.created_at desc`,
    [market.id]
  );
  const listings: ListingCardData[] = listingsResult.rows;
  const address = [market.address, market.city, market.state].filter(Boolean).join(", ");

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <Link href="/markets" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Markets
      </Link>

      {market.banner_image ? (
        <div className="relative mt-4 mb-8 h-48 sm:h-64 md:h-80 w-full overflow-hidden rounded-xl border border-gray-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={market.banner_image} alt={market.name} className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 sm:p-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FFAB00]">{market.name}</h1>
            {address && <p className="text-sm text-white/90 mt-1">{address}</p>}
            <p className="text-sm text-white/90 mt-1">
              {listings.length} business listing{listings.length === 1 ? "" : "s"} in this market
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">{market.name}</h1>
          {address && <p className="text-sm text-gray-600 mt-1">{address}</p>}
          <p className="text-sm text-gray-600 mt-1">
            {listings.length} business listing{listings.length === 1 ? "" : "s"} in this market
          </p>
        </div>
      )}

      {listings.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No business listings in this market yet.</div>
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
