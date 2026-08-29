import type { Metadata } from "next";
import Link from "next/link";
import { cardClass, containerClass } from "@/lib/siteUi";
import { buildMetadata } from "@/lib/site";
import connectionPool from "../../../../db";

export const metadata: Metadata = buildMetadata({
  title: "Markets & Business Hubs in Bihar",
  description:
    "Explore established markets and business hubs across Bihar. See the shops, wholesalers and service providers operating in each market, with addresses and contact details.",
  path: "/markets",
});

type Market = {
  id: number;
  name: string;
  slug: string;
  about_us: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  mobile_number: string | null;
  banner_image: string | null;
};

export default async function Markets() {
  const result = await connectionPool.query(
    "select id, name, slug, about_us, address, city, state, mobile_number, banner_image from markets order by created_at desc"
  );
  const markets: Market[] = result.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Markets</h1>
        <p className="text-sm text-gray-600 mt-1">
          {markets.length} market{markets.length === 1 ? "" : "s"} listed
        </p>
      </div>

      {markets.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No markets added yet.</div>
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {markets.map((market) => (
            <Link
              key={market.id}
              href={`/markets/${market.slug}`}
              className={`${cardClass} overflow-hidden flex flex-col hover:shadow-md hover:border-gray-400 transition-all`}
            >
              {market.banner_image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={market.banner_image} alt={market.name} className="h-44 w-full object-cover" />
              ) : (
                <div className="h-44 w-full bg-gray-100" />
              )}
              <div className="p-4 flex flex-col gap-2 flex-1">
                <h2 className="font-semibold text-lg leading-snug text-black">{market.name}</h2>
                {market.about_us && (
                  <p className="text-sm text-gray-600 line-clamp-2">{market.about_us}</p>
                )}
                <div className="mt-auto pt-2 flex flex-col gap-0.5">
                  {(market.address || market.city) && (
                    <p className="text-sm text-gray-600">
                      {[market.address, market.city, market.state].filter(Boolean).join(", ")}
                    </p>
                  )}
                  {market.mobile_number && <p className="text-sm text-gray-600">{market.mobile_number}</p>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
