import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/listings";
import { saveBrandImage } from "@/lib/brands";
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
    return NextResponse.redirect(new URL("/admin/brands/new?error=Brand+name+is+required", request.url), 303);
  }

  const slugInput = String(formData.get("slug") || "").trim();
  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const slug = await uniqueSlug(slugify(slugInput || name), async (candidate) => {
    const existing = await connectionPool.query("select id from brands where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });

  const result = await connectionPool.query(
    `insert into brands (name, slug, about, status, meta_title, meta_description, meta_keywords)
     values ($1, $2, $3, $4, $5, $6, $7)
     returning id`,
    [
      name,
      slug,
      fieldOrNull(formData, "about"),
      status,
      fieldOrNull(formData, "meta_title"),
      fieldOrNull(formData, "meta_description"),
      fieldOrNull(formData, "meta_keywords"),
    ]
  );
  const brandId = result.rows[0].id as number;

  await saveBrandImage(brandId, formData);

  return NextResponse.redirect(new URL("/admin/brands", request.url), 303);
}
