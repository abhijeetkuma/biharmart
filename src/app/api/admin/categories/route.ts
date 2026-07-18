import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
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

  try {
    await connectionPool.query("insert into categories (name) values ($1)", [name]);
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
