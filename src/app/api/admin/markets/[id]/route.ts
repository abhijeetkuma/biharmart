import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/shops";
import { saveBannerImage } from "@/lib/markets";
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
    return NextResponse.redirect(
      new URL(`/admin/markets/${id}/edit?error=Market+name+is+required`, request.url),
      303
    );
  }

  const existing = await connectionPool.query("select banner_image from markets where id = $1", [id]);
  if (existing.rows.length === 0) {
    return NextResponse.redirect(new URL("/admin/markets?error=Market+not+found", request.url), 303);
  }

  await connectionPool.query(
    `update markets set
      name = $1, about_us = $2, address = $3, city = $4, state = $5, pincode = $6, mobile_number = $7,
      meta_title = $8, meta_description = $9, meta_keywords = $10, updated_at = now()
     where id = $11`,
    [
      name,
      fieldOrNull(formData, "about_us"),
      fieldOrNull(formData, "address"),
      fieldOrNull(formData, "city"),
      fieldOrNull(formData, "state"),
      fieldOrNull(formData, "pincode"),
      fieldOrNull(formData, "mobile_number"),
      fieldOrNull(formData, "meta_title"),
      fieldOrNull(formData, "meta_description"),
      fieldOrNull(formData, "meta_keywords"),
      id,
    ]
  );

  await saveBannerImage(Number(id), formData, existing.rows[0].banner_image);

  return NextResponse.redirect(new URL("/admin/markets", request.url), 303);
}
