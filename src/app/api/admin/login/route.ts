import { NextRequest, NextResponse } from "next/server";
import { verifyCredentials, setSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  const adminId = await verifyCredentials(username, password);
  if (!adminId) {
    return NextResponse.redirect(new URL("/admin/login?error=1", request.url), 303);
  }

  await setSessionCookie(adminId);
  return NextResponse.redirect(new URL("/admin", request.url), 303);
}
