import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/listings";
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

  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  await connectionPool.query(
    `update markets set
      name = $1, about_us = $2, status = $3, address = $4, city = $5, state = $6, pincode = $7, mobile_number = $8,
      meta_title = $9, meta_description = $10, meta_keywords = $11, updated_at = now()
     where id = $12`,
    [
      name,
      fieldOrNull(formData, "about_us"),
      status,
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
