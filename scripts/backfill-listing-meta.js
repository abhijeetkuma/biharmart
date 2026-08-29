// One-time backfill: generate meta_title / meta_description / meta_keywords for
// listings where any of those SEO fields is still null. Only the null fields are
// written — anything an admin has already filled in is left untouched.
//
//   node scripts/backfill-listing-meta.js          # apply changes
//   node scripts/backfill-listing-meta.js --dry     # preview only, no writes

import connectionPool from "../db.js";

const DRY_RUN = process.argv.includes("--dry") || process.argv.includes("--dry-run");
const SITE_NAME = "Biharmart";

function stripHtml(html) {
  if (!html) return null;
  const text = String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text : null;
}

function truncate(text, max) {
  if (!text || text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:-]+$/, "") + "…";
}

function buildTitle(listing, categories) {
  const parts = [listing.name];
  if (categories[0] && !listing.name.toLowerCase().includes(categories[0].toLowerCase())) {
    parts.push(categories[0]);
  }
  if (listing.city) parts.push(listing.city);
  return truncate(`${parts.join(" - ")} | ${SITE_NAME}`, 65);
}

function isMeaningful(text, name) {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  // Skip values that are just the listing name repeated (very common in this data).
  return t.length > 3 && t !== name.trim().toLowerCase();
}

function buildDescription(listing, categories) {
  const brief = stripHtml(listing.brief_description);
  const desc = stripHtml(listing.description);
  const existing =
    (isMeaningful(brief, listing.name) && brief) ||
    (isMeaningful(desc, listing.name) && desc) ||
    null;
  if (existing) return truncate(existing, 160);

  const cat = categories[0] || "business";
  const where = listing.city
    ? `in ${listing.city}, ${listing.state || "Bihar"}`
    : `in ${listing.state || "Bihar"}`;
  return truncate(
    `${listing.name} is a ${cat.toLowerCase()} ${where}. Find address, contact number, opening hours, services and reviews on ${SITE_NAME}.`,
    160
  );
}

function buildKeywords(listing, categories) {
  const kw = [];
  const add = (v) => {
    if (!v) return;
    const t = v.trim();
    if (t && !kw.some((k) => k.toLowerCase() === t.toLowerCase())) kw.push(t);
  };

  add(listing.name);
  categories.forEach(add);
  add(listing.city);
  if (categories[0] && listing.city) add(`${categories[0]} in ${listing.city}`);
  if (listing.area) add(listing.area);
  if (listing.city) add(`${listing.name} ${listing.city}`);
  add(listing.state || "Bihar");
  add(SITE_NAME);

  return kw.slice(0, 15).join(", ");
}

async function main() {
  const { rows } = await connectionPool.query(
    `select s.id, s.name, s.area,
            coalesce(rc.cityname, nullif(s.city, ''))    as city,
            coalesce(rs.statename, nullif(s.state, ''), 'Bihar') as state,
            s.brif_description as brief_description, s.description,
            s.meta_title, s.meta_description, s.meta_keywords,
            coalesce(
              array_agg(c.name order by c.name) filter (where c.name is not null),
              '{}'
            ) as categories
       from listings s
       left join citys rc  on s.city ~ '^[0-9]+$'  and rc.cid = s.city::int
       left join states rs on s.state ~ '^[0-9]+$' and rs.sid = s.state::int
       left join listing_categories sc on sc.listing_id = s.id
       left join categories c on c.id = sc.category_id
      where s.meta_title is null
         or s.meta_description is null
         or s.meta_keywords is null
      group by s.id, rc.cityname, rs.statename`
  );

  console.log(`${rows.length} listing(s) need backfilling${DRY_RUN ? " (dry run)" : ""}\n`);

  const clean = (v) => {
    const t = (v ?? "").toString().trim();
    return t && !/^\d+$/.test(t) ? t : null;
  };

  let updated = 0;
  for (const listing of rows) {
    listing.city = clean(listing.city);
    listing.area = clean(listing.area);
    listing.state = clean(listing.state) || "Bihar";
    const categories = (listing.categories || []).filter((c) => clean(c));
    const title = listing.meta_title ?? buildTitle(listing, categories);
    const description = listing.meta_description ?? buildDescription(listing, categories);
    const keywords = listing.meta_keywords ?? buildKeywords(listing, categories);

    console.log(`#${listing.id} ${listing.name}`);
    if (listing.meta_title == null) console.log(`  title:    ${title}`);
    if (listing.meta_description == null) console.log(`  desc:     ${description}`);
    if (listing.meta_keywords == null) console.log(`  keywords: ${keywords}`);

    if (!DRY_RUN) {
      await connectionPool.query(
        `update listings
            set meta_title = $2,
                meta_description = $3,
                meta_keywords = $4,
                updated_at = now()
          where id = $1`,
        [listing.id, title, description, keywords]
      );
    }
    updated += 1;
  }

  console.log(`\n${DRY_RUN ? "Would update" : "Updated"} ${updated} listing(s).`);
  await connectionPool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
