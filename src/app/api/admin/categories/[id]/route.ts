import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { fieldOrNull } from "@/lib/listings";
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
      new URL(`/admin/categories/${id}/edit?error=Category+name+is+required`, request.url),
      303
    );
  }

  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  try {
    const result = await connectionPool.query(
      `update categories set
        name = $1, status = $2, meta_title = $3, meta_description = $4, meta_keywords = $5
       where id = $6
       returning id`,
      [
        name,
        status,
        fieldOrNull(formData, "meta_title"),
        fieldOrNull(formData, "meta_description"),
        fieldOrNull(formData, "meta_keywords"),
        id,
      ]
    );
    if (result.rows.length === 0) {
      return NextResponse.redirect(new URL("/admin/categories?error=Category+not+found", request.url), 303);
    }
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "23505") {
      return NextResponse.redirect(
        new URL(`/admin/categories/${id}/edit?error=A+category+with+that+name+already+exists`, request.url),
        303
      );
    }
    throw error;
  }

  return NextResponse.redirect(new URL("/admin/categories", request.url), 303);
}
