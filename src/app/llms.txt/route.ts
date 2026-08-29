import connectionPool from "@/lib/db";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, ORG_EMAIL } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const { rows } = await connectionPool.query(
    `select
       (select count(*)::int from listings where status = 'A')   as listings,
       (select count(*)::int from categories where status = 'A')  as categories,
       (select count(*)::int from markets where status = 'A')     as markets,
       (select count(*)::int from malls where status = 'A')       as malls,
       (select count(*)::int from brands where status = 'A')      as brands,
       (select count(*)::int from jobs where status = 'A')        as jobs`
  );
  const c = rows[0] ?? {};
  const n = (count: number, singular: string, plural = `${singular}s`) =>
    `${count ?? 0} ${count === 1 ? singular : plural}`;

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} (${SITE_URL}) is a free, publicly accessible business directory focused on
the Indian state of Bihar. It currently indexes ${n(c.listings, "business listing")} across
${n(c.categories, "category", "categories")}, ${n(c.markets, "market")}, ${n(c.malls, "mall")} and
${n(c.brands, "brand")}, plus ${n(c.jobs, "local job posting")}. Each business listing
includes name, address, area, city, pincode, phone, email, website, opening hours,
associated brands and customer reviews.

## Primary sections

- [Business listings](${SITE_URL}/listings): all businesses, filterable by category, market, mall, area and pincode
- [Categories](${SITE_URL}/categories): businesses grouped by trade / service type
- [Markets](${SITE_URL}/markets): established market areas and business hubs across Bihar
- [Malls](${SITE_URL}/malls): shopping malls and complexes
- [Brands](${SITE_URL}/brands): brands and the dealers / outlets that carry them
- [Jobs](${SITE_URL}/jobs): job openings posted by listed businesses
- [Search](${SITE_URL}/search?q=QUERY): free-text search across listings, categories, markets and brands

## Full index

- [XML sitemap](${SITE_URL}/sitemap.xml): every indexable URL with last-modified dates

## Usage notes

- Individual business pages live at ${SITE_URL}/listings/{slug} and carry schema.org
  LocalBusiness structured data (address, geo region, opening hours, aggregate rating).
- Job pages at ${SITE_URL}/jobs/{slug} carry schema.org JobPosting structured data.
- Content is in English. Coverage is Bihar, India.
- Contact: ${ORG_EMAIL}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
