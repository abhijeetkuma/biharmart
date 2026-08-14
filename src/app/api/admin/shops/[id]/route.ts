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
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const { id } = await params;
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return NextResponse.redirect(new URL(`/admin/shops/${id}/edit?error=Shop+name+is+required`, request.url), 303);
  }

  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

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
    `update shops set
      name = $1, description = $2, brif_description = $3, sevices = $4, contactperson = $5, status = $6,
      address = $7, area = $8, landmark = $9, city = $10, state = $11,
      pincode = $12, phone = $13, email = $14, website = $15, meta_title = $16, meta_description = $17, meta_keywords = $18,
      updated_at = now()
     where id = $19
     returning id`,
    [
      name,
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
      id,
    ]
  );

  if (result.rows.length === 0) {
    return NextResponse.redirect(new URL("/admin/shops?error=Shop+not+found", request.url), 303);
  }

  await saveShopImages(Number(id), formData, name);
  await saveShopHours(Number(id), parseShopHours(formData));
  await saveShopBrands(Number(id), parseShopBrandIds(formData));
  await saveShopCategories(Number(id), parseShopCategoryIds(formData));
  await saveShopMarkets(Number(id), parseShopMarketIds(formData));
  await saveShopMalls(Number(id), parseShopMallIds(formData));

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
