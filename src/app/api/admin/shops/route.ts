import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull, saveShopImages } from "@/lib/shops";
import connectionPool from "../../../../../db";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function uniqueSlug(base: string) {
  const root = base || "shop";
  let slug = root;
  let suffix = 1;
  for (;;) {
    const existing = await connectionPool.query("select id from shops where slug = $1", [slug]);
    if (existing.rows.length === 0) return slug;
    suffix += 1;
    slug = `${root}-${suffix}`;
  }
}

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

  const slug = await uniqueSlug(slugify(name));

  const result = await connectionPool.query(
    `insert into shops
      (name, slug, description, category_id, address, city, state, pincode, phone, email, opening_time, closing_time, days_open, meta_title, meta_description, meta_keywords)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
     returning id`,
    [
      name,
      slug,
      fieldOrNull(formData, "description"),
      categoryId,
      fieldOrNull(formData, "address"),
      fieldOrNull(formData, "city"),
      fieldOrNull(formData, "state"),
      fieldOrNull(formData, "pincode"),
      fieldOrNull(formData, "phone"),
      fieldOrNull(formData, "email"),
      fieldOrNull(formData, "opening_time"),
      fieldOrNull(formData, "closing_time"),
      fieldOrNull(formData, "days_open"),
      fieldOrNull(formData, "meta_title"),
      fieldOrNull(formData, "meta_description"),
      fieldOrNull(formData, "meta_keywords"),
    ]
  );
  const shopId = result.rows[0].id as number;

  await saveShopImages(shopId, formData, name);

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
