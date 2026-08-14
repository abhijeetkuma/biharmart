import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/listings";
import { saveBannerImage } from "@/lib/markets";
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
    return NextResponse.redirect(new URL("/admin/markets/new?error=Market+name+is+required", request.url), 303);
  }

  const slug = await uniqueSlug(slugify(name), async (candidate) => {
    const existing = await connectionPool.query("select id from markets where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });
  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const result = await connectionPool.query(
    `insert into markets (name, slug, about_us, status, address, city, state, pincode, mobile_number, meta_title, meta_description, meta_keywords)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     returning id`,
    [
      name,
      slug,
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
    ]
  );
  const marketId = result.rows[0].id as number;

  await saveBannerImage(marketId, formData);

  return NextResponse.redirect(new URL("/admin/markets", request.url), 303);
}
