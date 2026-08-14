import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sanitizeHtml from "sanitize-html";
import connectionPool from "../../db";
import { WEEKDAYS, type ListingHours } from "./weekdays";
import type { ListingCardData } from "@/components/ListingCard";

export { WEEKDAYS, splitServices, type ListingHours } from "./weekdays";

export function fieldOrNull(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value ? value : null;
}

// listings.city/listings.state store the citys.cid / states.sid as text (the dropdown's
// option value). These joins + expressions resolve that id to the display name at
// query time. Rows that still hold a plain name (older data saved before the id-based
// dropdown) pass through unchanged since the numeric-only join condition won't match.
export const CITY_JOIN_SQL = "left join citys rc on s.city ~ '^[0-9]+$' and rc.cid = s.city::int";
export const STATE_JOIN_SQL = "left join states rs on s.state ~ '^[0-9]+$' and rs.sid = s.state::int";
export const CITY_NAME_EXPR = "coalesce(rc.cityname, s.city)";
export const STATE_NAME_EXPR = "coalesce(rs.statename, s.state)";
export const CITY_SELECT_SQL = `${CITY_NAME_EXPR} as city`;
export const STATE_SELECT_SQL = `${STATE_NAME_EXPR} as state`;

export function sanitizeDescriptionHtml(html: string | null): string | null {
  if (!html) return null;
  const clean = sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "a", "blockquote", "h2", "h3", "h4"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
    },
  }).trim();
  return clean ? clean : null;
}

export function stripHtml(html: string | null): string | null {
  if (!html) return null;
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).trim();
  return text ? text : null;
}

export type ListingsFilters = {
  category?: string;
  market?: string;
  mall?: string;
  pincode?: string;
  area?: string;
  landmark?: string;
};

function buildListingConditions(filters: ListingsFilters) {
  const { category, market, mall, pincode, area, landmark } = filters;

  const conditions: string[] = ["s.status = 'A'"];
  const params: (string | number)[] = [];

  const categoryId = category ? Number(category) : null;
  if (categoryId) {
    params.push(categoryId);
    conditions.push(
      `exists (select 1 from listing_categories sc where sc.listing_id = s.id and sc.category_id = $${params.length})`
    );
  }

  const marketId = market ? Number(market) : null;
  if (marketId) {
    params.push(marketId);
    conditions.push(
      `exists (select 1 from listing_markets sm where sm.listing_id = s.id and sm.market_id = $${params.length})`
    );
  }

  const mallId = mall ? Number(mall) : null;
  if (mallId) {
    params.push(mallId);
    conditions.push(
      `exists (select 1 from listing_malls sml where sml.listing_id = s.id and sml.mall_id = $${params.length})`
    );
  }

  if (pincode?.trim()) {
    params.push(`%${pincode.trim()}%`);
    conditions.push(`s.pincode ilike $${params.length}`);
  }

  if (area?.trim()) {
    params.push(`%${area.trim()}%`);
    conditions.push(`s.area ilike $${params.length}`);
  }

  if (landmark?.trim()) {
    params.push(`%${landmark.trim()}%`);
    conditions.push(`s.landmark ilike $${params.length}`);
  }

  return { conditions, params };
}

export async function fetchListings(filters: ListingsFilters, limit: number, offset: number) {
  const { conditions, params } = buildListingConditions(filters);

  // Fetch one extra row to detect whether more pages remain, without a separate count query.
  params.push(limit + 1);
  const limitIdx = params.length;
  params.push(offset);
  const offsetIdx = params.length;

  const result = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
      (select string_agg(c.name, ', ' order by c.name)
       from listing_categories sc join categories c on c.id = sc.category_id
       where sc.listing_id = s.id) as category_names,
      (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from listings s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     where ${conditions.join(" and ")}
     order by s.created_at desc, s.id desc
     limit $${limitIdx} offset $${offsetIdx}`,
    params
  );

  const hasMore = result.rows.length > limit;
  return { listings: result.rows.slice(0, limit) as ListingCardData[], hasMore };
}

export async function countListings(filters: ListingsFilters) {
  const { conditions, params } = buildListingConditions(filters);
  const result = await connectionPool.query(
    `select count(*)::int as count from listings s where ${conditions.join(" and ")}`,
    params
  );
  return result.rows[0].count as number;
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function buildListingMeta({
  name,
  description,
  address,
  pincode,
  phone,
}: {
  name: string;
  description?: string | null;
  address?: string | null;
  pincode?: string | null;
  phone?: string | null;
}) {
  const location = [address, pincode].filter(Boolean).join(" - ");
  const metaTitle = truncate(location ? `${name} - ${location}` : name, 60);

  const summary = description?.trim() || `${name} listing details`;
  const contact = [address, pincode, phone].filter(Boolean).join(", ");
  const metaDescription = truncate(contact ? `${summary} Located at ${contact}.` : summary, 160);

  const metaKeywords = truncate(
    [name, description, address, pincode, phone]
      .filter((value): value is string => Boolean(value && value.trim()))
      .join(", "),
    255
  );

  return { metaTitle, metaDescription, metaKeywords };
}

export function parseListingHours(formData: FormData): ListingHours[] {
  return WEEKDAYS.map(({ value }) => {
    const isClosed = formData.get(`hours_${value}_closed`) != null;
    return {
      day_of_week: value,
      is_closed: isClosed,
      opens_at: isClosed ? null : fieldOrNull(formData, `hours_${value}_open`),
      closes_at: isClosed ? null : fieldOrNull(formData, `hours_${value}_close`),
    };
  });
}

export async function saveListingHours(listingId: number, hours: ListingHours[]) {
  await connectionPool.query("delete from listing_hours where listing_id = $1", [listingId]);
  for (const day of hours) {
    await connectionPool.query(
      "insert into listing_hours (listing_id, day_of_week, is_closed, opens_at, closes_at) values ($1, $2, $3, $4, $5)",
      [listingId, day.day_of_week, day.is_closed, day.opens_at, day.closes_at]
    );
  }
}

function parseIdList(formData: FormData, key: string): number[] {
  return formData
    .getAll(key)
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);
}

async function saveListingJoinIds(table: string, column: string, listingId: number, ids: number[]) {
  await connectionPool.query(`delete from ${table} where listing_id = $1`, [listingId]);
  for (const id of ids) {
    await connectionPool.query(
      `insert into ${table} (listing_id, ${column}) values ($1, $2) on conflict do nothing`,
      [listingId, id]
    );
  }
}

export function parseListingBrandIds(formData: FormData): number[] {
  return parseIdList(formData, "brand_ids");
}

export async function saveListingBrands(listingId: number, brandIds: number[]) {
  await saveListingJoinIds("listing_brands", "brand_id", listingId, brandIds);
}

export function parseListingCategoryIds(formData: FormData): number[] {
  return parseIdList(formData, "category_ids");
}

export async function saveListingCategories(listingId: number, categoryIds: number[]) {
  await saveListingJoinIds("listing_categories", "category_id", listingId, categoryIds);
}

export function parseListingMarketIds(formData: FormData): number[] {
  return parseIdList(formData, "market_ids");
}

export async function saveListingMarkets(listingId: number, marketIds: number[]) {
  await saveListingJoinIds("listing_markets", "market_id", listingId, marketIds);
}

export function parseListingMallIds(formData: FormData): number[] {
  return parseIdList(formData, "mall_ids");
}

export async function saveListingMalls(listingId: number, mallIds: number[]) {
  await saveListingJoinIds("listing_malls", "mall_id", listingId, mallIds);
}

export async function saveListingImages(listingId: number, formData: FormData, listingName: string) {
  const images = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0 && entry.type.startsWith("image/"));

  if (images.length === 0) return;

  const existingCount = await connectionPool.query(
    "select count(*)::int as count from listing_images where listing_id = $1",
    [listingId]
  );
  const isFirstUpload = existingCount.rows[0].count === 0;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "listings", String(listingId));
  await mkdir(uploadDir, { recursive: true });

  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
    const ext = extMatch ? extMatch[0].toLowerCase() : "";
    const filename = `${Date.now()}-${i}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    const publicUrl = `/uploads/listings/${listingId}/${filename}`;
    await connectionPool.query(
      "insert into listing_images (listing_id, image_url, alt_text, is_primary) values ($1, $2, $3, $4)",
      [listingId, publicUrl, listingName, isFirstUpload && i === 0]
    );
  }
}
