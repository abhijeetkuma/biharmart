import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/shops";
import { saveBannerImage } from "@/lib/markets";
import connectionPool from "../../../../../db";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return NextResponse.redirect(new URL("/admin/markets/new?error=Market+name+is+required", request.url), 303);
  }

  const result = await connectionPool.query(
    `insert into markets (name, about_us, address, city, state, pincode, mobile_number, meta_title, meta_description, meta_keywords)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     returning id`,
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
    ]
  );
  const marketId = result.rows[0].id as number;

  await saveBannerImage(marketId, formData);

  return NextResponse.redirect(new URL("/admin/markets", request.url), 303);
}
