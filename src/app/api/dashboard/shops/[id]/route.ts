import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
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
  const session = await getUserSession();
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const { id } = await params;
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return NextResponse.redirect(
      new URL(`/dashboard/shops/${id}/edit?error=Shop+name+is+required`, request.url),
      303
    );
  }

  const description = fieldOrNull(formData, "description");
  const address = fieldOrNull(formData, "address");
  const pincode = fieldOrNull(formData, "pincode");
  const phone = fieldOrNull(formData, "phone");
  const autoMeta = buildShopMeta({ name, description, address, pincode, phone });

  const result = await connectionPool.query(
    `update shops set
      name = $1, description = $2, address = $3, area = $4, landmark = $5, city = $6, state = $7,
      pincode = $8, phone = $9, email = $10, website = $11, meta_title = $12, meta_description = $13, meta_keywords = $14,
      updated_at = now()
     where id = $15 and user_id = $16
     returning id`,
    [
      name,
      description,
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
      session.userId,
    ]
  );

  if (result.rows.length === 0) {
    return NextResponse.redirect(new URL("/dashboard?error=Shop+not+found", request.url), 303);
  }

  await saveShopImages(Number(id), formData, name);
  await saveShopHours(Number(id), parseShopHours(formData));
  await saveShopBrands(Number(id), parseShopBrandIds(formData));
  await saveShopCategories(Number(id), parseShopCategoryIds(formData));
  await saveShopMarkets(Number(id), parseShopMarketIds(formData));

  return NextResponse.redirect(new URL("/dashboard", request.url), 303);
}
