import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  buildShopMeta,
  fieldOrNull,
  parseShopBrandIds,
  parseShopCategoryIds,
  parseShopHours,
  parseShopMallIds,
  parseShopMarketIds,
  saveShopBrands,
  saveShopCategories,
  saveShopHours,
  saveShopImages,
  saveShopMalls,
  saveShopMarkets,
  sanitizeDescriptionHtml,
  stripHtml,
} from "@/lib/shops";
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

  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const slug = await uniqueSlug(slugify(name), async (candidate) => {
    const existing = await connectionPool.query("select id from shops where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });

  const description = sanitizeDescriptionHtml(fieldOrNull(formData, "description"));
  const briefDescription = fieldOrNull(formData, "brief_description");
  const services = fieldOrNull(formData, "services");
  const contactPerson = fieldOrNull(formData, "contact_person");
  const address = fieldOrNull(formData, "address");
  const pincode = fieldOrNull(formData, "pincode");
  const phone = fieldOrNull(formData, "phone");
  const autoMeta = buildShopMeta({
    name,
    description: briefDescription ?? stripHtml(description),
    address,
    pincode,
    phone,
  });

  const result = await connectionPool.query(
    `insert into shops
      (name, slug, description, brif_description, sevices, contactperson, status, address, area, landmark, city, state, pincode, phone, email, website, meta_title, meta_description, meta_keywords)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     returning id`,
    [
      name,
      slug,
      description,
      briefDescription,
      services,
      contactPerson,
      status,
      address,
      fieldOrNull(formData, "area"),
      fieldOrNull(formData, "landmark"),
      fieldOrNull(formData, "city"),
      fieldOrNull(formData, "state"),
      pincode,
      phone,
      fieldOrNull(formData, "email"),
      fieldOrNull(formData, "website"),
      fieldOrNull(formData, "meta_title") ?? autoMeta.metaTitle,
      fieldOrNull(formData, "meta_description") ?? autoMeta.metaDescription,
      fieldOrNull(formData, "meta_keywords") ?? autoMeta.metaKeywords,
    ]
  );
  const shopId = result.rows[0].id as number;

  await saveShopImages(shopId, formData, name);
  await saveShopHours(shopId, parseShopHours(formData));
  await saveShopBrands(shopId, parseShopBrandIds(formData));
  await saveShopCategories(shopId, parseShopCategoryIds(formData));
  await saveShopMarkets(shopId, parseShopMarketIds(formData));
  await saveShopMalls(shopId, parseShopMallIds(formData));

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
