import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { buildShopMeta, fieldOrNull, saveShopImages } from "@/lib/shops";
import { slugify, uniqueSlug } from "@/lib/slug";
import connectionPool from "../../../../../db";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return NextResponse.redirect(new URL("/admin/shops/new?error=Shop+name+is+required", request.url), 303);
  }

  const categoryIdRaw = String(formData.get("category_id") || "");
  const categoryId = categoryIdRaw ? Number(categoryIdRaw) : null;
  const marketIdRaw = String(formData.get("market_id") || "");
  const marketId = marketIdRaw ? Number(marketIdRaw) : null;
  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const slug = await uniqueSlug(slugify(name), async (candidate) => {
    const existing = await connectionPool.query("select id from shops where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });

  const description = fieldOrNull(formData, "description");
  const address = fieldOrNull(formData, "address");
  const pincode = fieldOrNull(formData, "pincode");
  const phone = fieldOrNull(formData, "phone");
  const autoMeta = buildShopMeta({ name, description, address, pincode, phone });

  const result = await connectionPool.query(
    `insert into shops
      (name, slug, description, category_id, market_id, status, address, city, state, pincode, phone, email, opening_time, closing_time, days_open, meta_title, meta_description, meta_keywords)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
     returning id`,
    [
      name,
      slug,
      description,
      categoryId,
      marketId,
      status,
      address,
      fieldOrNull(formData, "city"),
      fieldOrNull(formData, "state"),
      pincode,
      phone,
      fieldOrNull(formData, "email"),
      fieldOrNull(formData, "opening_time"),
      fieldOrNull(formData, "closing_time"),
      fieldOrNull(formData, "days_open"),
      fieldOrNull(formData, "meta_title") ?? autoMeta.metaTitle,
      fieldOrNull(formData, "meta_description") ?? autoMeta.metaDescription,
      fieldOrNull(formData, "meta_keywords") ?? autoMeta.metaKeywords,
    ]
  );
  const shopId = result.rows[0].id as number;

  await saveShopImages(shopId, formData, name);

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
