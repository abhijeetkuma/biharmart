import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/listings";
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
    return NextResponse.redirect(new URL("/admin/categories/new?error=Category+name+is+required", request.url), 303);
  }

  const slug = await uniqueSlug(slugify(name), async (candidate) => {
    const existing = await connectionPool.query("select id from categories where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });
  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  try {
    await connectionPool.query(
      `insert into categories (name, slug, status, meta_title, meta_description, meta_keywords)
       values ($1, $2, $3, $4, $5, $6)`,
      [
        name,
        slug,
        status,
        fieldOrNull(formData, "meta_title"),
        fieldOrNull(formData, "meta_description"),
        fieldOrNull(formData, "meta_keywords"),
      ]
    );
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "23505") {
      return NextResponse.redirect(
        new URL("/admin/categories/new?error=A+category+with+that+name+already+exists", request.url),
        303
      );
    }
    throw error;
  }

  return NextResponse.redirect(new URL("/admin/categories", request.url), 303);
}
