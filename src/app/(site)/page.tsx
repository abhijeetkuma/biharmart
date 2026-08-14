import Link from "next/link";
import HeroSlider, { type HeroSlide } from "@/components/HeroSlider";
import AdvertisementBanner from "@/components/AdvertisementBanner";
import ShopCard, { type ShopCardData } from "@/components/ShopCard";
import { badgeClass, cardClass, containerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";
import { CITY_JOIN_SQL, CITY_SELECT_SQL, STATE_JOIN_SQL, STATE_SELECT_SQL } from "@/lib/shops";
import connectionPool from "../../../db";

type MarketRow = {
  id: number;
  name: string;
  slug: string;
  about_us: string | null;
  city: string | null;
  banner_image: string | null;
};

type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  shop_count: number;
};

type BrandRow = {
  id: number;
  name: string;
  slug: string;
  image: string | null;
};

const fallbackSlides: HeroSlide[] = [
  {
    id: "welcome",
    eyebrow: "Bihar's local business directory",
    title: "Discover business listings & markets across Bihar",
    subtitle: "Find local businesses, offices and companies — all in one place.",
    image: null,
    href: "/shops",
    ctaLabel: "Browse Business Listings",
  },
  {
    id: "list-your-shop",
    eyebrow: "For business owners",
    title: "Get your business listed",
    subtitle: "List your business on Bihar Mart and reach customers searching nearby.",
    image: null,
    href: "/company",
    ctaLabel: "Learn More",
  },
];

type StatsRow = { shops: number; categories: number; markets: number; brands: number };

export default async function Home() {
  const [marketsResult, categoriesResult, shopsResult, brandsResult, statsResult] = await Promise.all([
    connectionPool.query(
      `select id, name, slug, about_us, city, banner_image
       from markets where status = 'A' order by created_at desc`
    ),
    connectionPool.query(
      `select c.id, c.name, c.slug, count(distinct sc.shop_id) filter (where s.status = 'A')::int as shop_count
       from categories c
       left join shop_categories sc on sc.category_id = c.id
       left join shops s on s.id = sc.shop_id
       where c.status = 'A'
       group by c.id, c.name, c.slug
       order by shop_count desc, c.name
       limit 8`
    ),
    connectionPool.query(
      `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
         (select string_agg(c.name, ', ' order by c.name)
          from shop_categories sc join categories c on c.id = sc.category_id
          where sc.shop_id = s.id) as category_names,
         (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image
       from shops s
       ${CITY_JOIN_SQL}
       ${STATE_JOIN_SQL}
       where s.status = 'A'
       order by s.views_count desc, s.created_at desc
       limit 6`
    ),
    connectionPool.query(
      `select id, name, slug, image from brands where status = 'A' order by created_at desc limit 10`
    ),
    connectionPool.query(
      `select
         (select count(*)::int from shops where status = 'A') as shops,
         (select count(*)::int from categories where status = 'A') as categories,
         (select count(*)::int from markets where status = 'A') as markets,
         (select count(*)::int from brands where status = 'A') as brands`
    ),
  ]);

  const markets: MarketRow[] = marketsResult.rows;
  const categories: CategoryRow[] = categoriesResult.rows;
  const shops: ShopCardData[] = shopsResult.rows;
  const brands: BrandRow[] = brandsResult.rows;
  const stats: StatsRow = statsResult.rows[0];

  const marketSlides: HeroSlide[] = markets
    .filter((market) => market.banner_image)
    .map((market) => ({
      id: market.id,
      eyebrow: "Featured Market",
      title: market.name,
      subtitle: market.about_us || market.city,
      image: market.banner_image,
      href: `/markets/${market.slug}`,
      ctaLabel: "Explore Market",
    }));

  const slides = marketSlides.length > 0 ? [...marketSlides, ...fallbackSlides.slice(0, 1)] : fallbackSlides;

  return (
    <div>
      <HeroSlider slides={slides} />

      <AdvertisementBanner position="homepage_top" />

      <div className={`${containerClass} py-6 sm:py-8`}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Business Listings", value: stats.shops, href: "/shops" },
            { label: "Categories", value: stats.categories, href: "/categories" },
            { label: "Markets", value: stats.markets, href: "/markets" },
            { label: "Brands", value: stats.brands, href: "/shops" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`${cardClass} px-4 py-5 text-center hover:border-gray-400 hover:shadow-sm transition-all`}
            >
              <p className="text-2xl sm:text-3xl font-bold text-black">{item.value}</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">{item.label}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className={`${containerClass} py-6 sm:py-10`}>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-black">Browse by Category</h2>
            <p className="text-sm text-gray-600 mt-1">Popular categories across Bihar</p>
          </div>
          <Link href="/categories" className="text-sm font-medium text-black hover:underline shrink-0">
            View all &rarr;
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className={`${cardClass} p-12 text-center text-gray-600`}>No categories added yet.</div>
        ) : (
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className={`${cardClass} px-4 py-6 text-center hover:border-gray-400 hover:shadow-sm transition-all`}
              >
                <p className="font-medium text-black">{category.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {category.shop_count} listing{category.shop_count === 1 ? "" : "s"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <AdvertisementBanner position="homepage_sidebar" />

      {shops.length > 0 && (
        <div className={`${containerClass} py-6 sm:py-10`}>
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-black">Trending Business Listings</h2>
              <p className="text-sm text-gray-600 mt-1">Most viewed listings right now</p>
            </div>
            <Link href="/shops" className="text-sm font-medium text-black hover:underline shrink-0">
              View all &rarr;
            </Link>
          </div>

          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        </div>
      )}

      {markets.length > 0 && (
        <div className={`${containerClass} py-6 sm:py-10`}>
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-black">Markets</h2>
              <p className="text-sm text-gray-600 mt-1">Business hubs across Bihar</p>
            </div>
            <Link href="/markets" className="text-sm font-medium text-black hover:underline shrink-0">
              View all &rarr;
            </Link>
          </div>

          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {markets.slice(0, 3).map((market) => (
              <Link
                key={market.id}
                href={`/markets/${market.slug}`}
                className={`${cardClass} overflow-hidden flex flex-col hover:shadow-md hover:border-gray-400 transition-all`}
              >
                {market.banner_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={market.banner_image} alt={market.name} className="h-40 w-full object-cover" />
                ) : (
                  <div className="h-40 w-full bg-gray-100" />
                )}
                <div className="p-4 flex flex-col gap-1">
                  <h3 className="font-semibold text-black">{market.name}</h3>
                  {(market.about_us || market.city) && (
                    <p className="text-sm text-gray-600 line-clamp-2">{market.about_us || market.city}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {brands.length > 0 && (
        <div className={`${containerClass} py-6 sm:py-10`}>
          <h2 className="text-2xl font-bold tracking-tight text-black mb-5">Popular Brands</h2>
          <div className="flex flex-wrap gap-4">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href="/shops"
                className={`${cardClass} flex items-center gap-3 px-4 py-3 hover:border-gray-400 hover:shadow-sm transition-all`}
              >
                {brand.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={brand.image} alt={brand.name} className="h-8 w-8 rounded object-cover" />
                ) : (
                  <div className="h-8 w-8 rounded bg-gray-100" />
                )}
                <span className={`${badgeClass} border-none bg-transparent px-0 font-semibold`}>{brand.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className={`${containerClass} py-10 sm:py-16`}>
        <div className={`${cardClass} px-6 py-10 sm:py-14 text-center flex flex-col items-center gap-4`}>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">Own a business in Bihar?</h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl">
            Get listed on Bihar Mart and let customers find you across business listings, categories and markets.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-2 w-full sm:w-auto">
            <Link href="/company" className={`${primaryButtonClass} w-full sm:w-auto`}>
              Get in Touch
            </Link>
            <Link href="/shops" className={`${secondaryButtonClass} w-full sm:w-auto`}>
              Browse Business Listings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
