import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sanitizeHtml from "sanitize-html";
import connectionPool from "../../db";
import { WEEKDAYS, type ShopHours } from "./weekdays";
import type { ShopCardData } from "@/components/ShopCard";

export { WEEKDAYS, splitServices, type ShopHours } from "./weekdays";

export function fieldOrNull(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value ? value : null;
}

// shops.city/shops.state store the citys.cid / states.sid as text (the dropdown's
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

export type ShopsFilters = {
  category?: string;
  market?: string;
  mall?: string;
  pincode?: string;
  area?: string;
  landmark?: string;
};

function buildShopConditions(filters: ShopsFilters) {
  const { category, market, mall, pincode, area, landmark } = filters;

  const conditions: string[] = ["s.status = 'A'"];
  const params: (string | number)[] = [];

  const categoryId = category ? Number(category) : null;
  if (categoryId) {
    params.push(categoryId);
    conditions.push(
      `exists (select 1 from shop_categories sc where sc.shop_id = s.id and sc.category_id = $${params.length})`
    );
  }

  const marketId = market ? Number(market) : null;
  if (marketId) {
    params.push(marketId);
    conditions.push(
      `exists (select 1 from shop_markets sm where sm.shop_id = s.id and sm.market_id = $${params.length})`
    );
  }

  const mallId = mall ? Number(mall) : null;
  if (mallId) {
    params.push(mallId);
    conditions.push(
      `exists (select 1 from shop_malls sml where sml.shop_id = s.id and sml.mall_id = $${params.length})`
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

export async function fetchShops(filters: ShopsFilters, limit: number, offset: number) {
  const { conditions, params } = buildShopConditions(filters);

  // Fetch one extra row to detect whether more pages remain, without a separate count query.
  params.push(limit + 1);
  const limitIdx = params.length;
  params.push(offset);
  const offsetIdx = params.length;

  const result = await connectionPool.query(
    `select s.id, s.slug, s.name, s.description, s.address, ${CITY_SELECT_SQL}, ${STATE_SELECT_SQL}, s.phone,
      (select string_agg(c.name, ', ' order by c.name)
       from shop_categories sc join categories c on c.id = sc.category_id
       where sc.shop_id = s.id) as category_names,
      (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image
     from shops s
     ${CITY_JOIN_SQL}
     ${STATE_JOIN_SQL}
     where ${conditions.join(" and ")}
     order by s.created_at desc, s.id desc
     limit $${limitIdx} offset $${offsetIdx}`,
    params
  );

  const hasMore = result.rows.length > limit;
  return { shops: result.rows.slice(0, limit) as ShopCardData[], hasMore };
}

export async function countShops(filters: ShopsFilters) {
  const { conditions, params } = buildShopConditions(filters);
  const result = await connectionPool.query(
    `select count(*)::int as count from shops s where ${conditions.join(" and ")}`,
    params
  );
  return result.rows[0].count as number;
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function buildShopMeta({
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

  const summary = description?.trim() || `${name} shop details`;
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

export function parseShopHours(formData: FormData): ShopHours[] {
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

export async function saveShopHours(shopId: number, hours: ShopHours[]) {
  await connectionPool.query("delete from shop_hours where shop_id = $1", [shopId]);
  for (const day of hours) {
    await connectionPool.query(
      "insert into shop_hours (shop_id, day_of_week, is_closed, opens_at, closes_at) values ($1, $2, $3, $4, $5)",
      [shopId, day.day_of_week, day.is_closed, day.opens_at, day.closes_at]
    );
  }
}

function parseIdList(formData: FormData, key: string): number[] {
  return formData
    .getAll(key)
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);
}

async function saveShopJoinIds(table: string, column: string, shopId: number, ids: number[]) {
  await connectionPool.query(`delete from ${table} where shop_id = $1`, [shopId]);
  for (const id of ids) {
    await connectionPool.query(
      `insert into ${table} (shop_id, ${column}) values ($1, $2) on conflict do nothing`,
      [shopId, id]
    );
  }
}

export function parseShopBrandIds(formData: FormData): number[] {
  return parseIdList(formData, "brand_ids");
}

export async function saveShopBrands(shopId: number, brandIds: number[]) {
  await saveShopJoinIds("shop_brands", "brand_id", shopId, brandIds);
}

export function parseShopCategoryIds(formData: FormData): number[] {
  return parseIdList(formData, "category_ids");
}

export async function saveShopCategories(shopId: number, categoryIds: number[]) {
  await saveShopJoinIds("shop_categories", "category_id", shopId, categoryIds);
}

export function parseShopMarketIds(formData: FormData): number[] {
  return parseIdList(formData, "market_ids");
}

export async function saveShopMarkets(shopId: number, marketIds: number[]) {
  await saveShopJoinIds("shop_markets", "market_id", shopId, marketIds);
}

export function parseShopMallIds(formData: FormData): number[] {
  return parseIdList(formData, "mall_ids");
}

export async function saveShopMalls(shopId: number, mallIds: number[]) {
  await saveShopJoinIds("shop_malls", "mall_id", shopId, mallIds);
}

export async function saveShopImages(shopId: number, formData: FormData, shopName: string) {
  const images = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0 && entry.type.startsWith("image/"));

  if (images.length === 0) return;

  const existingCount = await connectionPool.query(
    "select count(*)::int as count from shop_images where shop_id = $1",
    [shopId]
  );
  const isFirstUpload = existingCount.rows[0].count === 0;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "shops", String(shopId));
  await mkdir(uploadDir, { recursive: true });

  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
    const ext = extMatch ? extMatch[0].toLowerCase() : "";
    const filename = `${Date.now()}-${i}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    const publicUrl = `/uploads/shops/${shopId}/${filename}`;
    await connectionPool.query(
      "insert into shop_images (shop_id, image_url, alt_text, is_primary) values ($1, $2, $3, $4)",
      [shopId, publicUrl, shopName, isFirstUpload && i === 0]
    );
  }
}
