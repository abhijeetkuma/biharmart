import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  buildShopMeta,
  fieldOrNull,
  parseShopBrandIds,
  parseShopCategoryIds,
  parseShopHours,
  parseShopMarketIds,
  saveShopBrands,
  saveShopCategories,
  saveShopHours,
  saveShopImages,
  saveShopMarkets,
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

  const description = fieldOrNull(formData, "description");
  const address = fieldOrNull(formData, "address");
  const pincode = fieldOrNull(formData, "pincode");
  const phone = fieldOrNull(formData, "phone");
  const autoMeta = buildShopMeta({ name, description, address, pincode, phone });

  const result = await connectionPool.query(
    `update shops set
      name = $1, description = $2, status = $3, address = $4, area = $5, landmark = $6, city = $7, state = $8,
      pincode = $9, phone = $10, email = $11, website = $12, meta_title = $13, meta_description = $14, meta_keywords = $15,
      updated_at = now()
     where id = $16
     returning id`,
    [
      name,
      description,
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

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
