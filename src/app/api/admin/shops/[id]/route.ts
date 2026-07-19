import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { buildShopMeta, fieldOrNull, saveShopImages } from "@/lib/shops";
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

  const categoryIdRaw = String(formData.get("category_id") || "");
  const categoryId = categoryIdRaw ? Number(categoryIdRaw) : null;
  const marketIdRaw = String(formData.get("market_id") || "");
  const marketId = marketIdRaw ? Number(marketIdRaw) : null;
  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const description = fieldOrNull(formData, "description");
  const address = fieldOrNull(formData, "address");
  const pincode = fieldOrNull(formData, "pincode");
  const phone = fieldOrNull(formData, "phone");
  const autoMeta = buildShopMeta({ name, description, address, pincode, phone });

  const result = await connectionPool.query(
    `update shops set
      name = $1, description = $2, category_id = $3, market_id = $4, status = $5, address = $6, city = $7, state = $8,
      pincode = $9, phone = $10, email = $11, opening_time = $12, closing_time = $13,
      days_open = $14, meta_title = $15, meta_description = $16, meta_keywords = $17,
      updated_at = now()
     where id = $18
     returning id`,
    [
      name,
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
      id,
    ]
  );

  if (result.rows.length === 0) {
    return NextResponse.redirect(new URL("/admin/shops?error=Shop+not+found", request.url), 303);
  }

  await saveShopImages(Number(id), formData, name);

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
