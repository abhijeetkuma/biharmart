import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull, saveShopImages } from "@/lib/shops";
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

  const result = await connectionPool.query(
    `update shops set
      name = $1, description = $2, category_id = $3, address = $4, city = $5, state = $6,
      pincode = $7, phone = $8, email = $9, opening_time = $10, closing_time = $11,
      days_open = $12, meta_title = $13, meta_description = $14, meta_keywords = $15,
      updated_at = now()
     where id = $16
     returning id`,
    [
      name,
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
      id,
    ]
  );

  if (result.rows.length === 0) {
    return NextResponse.redirect(new URL("/admin/shops?error=Shop+not+found", request.url), 303);
  }

  await saveShopImages(Number(id), formData, name);

  return NextResponse.redirect(new URL("/admin/shops", request.url), 303);
}
