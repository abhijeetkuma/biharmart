import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/listings";
import { saveBrandImage } from "@/lib/brands";
import { slugify, uniqueSlug } from "@/lib/slug";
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
      new URL(`/admin/brands/${id}/edit?error=Brand+name+is+required`, request.url),
      303
    );
  }

  const existing = await connectionPool.query("select image from brands where id = $1", [id]);
  if (existing.rows.length === 0) {
    return NextResponse.redirect(new URL("/admin/brands?error=Brand+not+found", request.url), 303);
  }

  const slugInput = String(formData.get("slug") || "").trim();
  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const slug = await uniqueSlug(slugify(slugInput || name), async (candidate) => {
    const conflict = await connectionPool.query(
      "select id from brands where slug = $1 and id <> $2",
      [candidate, id]
    );
    return conflict.rows.length > 0;
  });

  await connectionPool.query(
    `update brands set
      name = $1, slug = $2, about = $3, status = $4,
      meta_title = $5, meta_description = $6, meta_keywords = $7, updated_at = now()
     where id = $8`,
    [
      name,
      slug,
      fieldOrNull(formData, "about"),
      status,
      fieldOrNull(formData, "meta_title"),
      fieldOrNull(formData, "meta_description"),
      fieldOrNull(formData, "meta_keywords"),
      id,
    ]
  );

  await saveBrandImage(Number(id), formData, existing.rows[0].image);

  return NextResponse.redirect(new URL("/admin/brands", request.url), 303);
}
