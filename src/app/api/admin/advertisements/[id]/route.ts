import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const { id } = await params;
  const formData = await request.formData();
  const status = String(formData.get("status") || "");
  if (!["A", "D"].includes(status)) {
    return NextResponse.redirect(new URL("/admin/advertisements?error=Invalid+status", request.url), 303);
  }

  await connectionPool.query("update advertisements set status = $1, updated_at = now() where id = $2", [
    status,
    id,
  ]);

  return NextResponse.redirect(new URL("/admin/advertisements", request.url), 303);
}
