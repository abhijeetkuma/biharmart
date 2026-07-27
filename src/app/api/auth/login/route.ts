import { NextRequest, NextResponse } from "next/server";
import { verifyUserCredentials, setUserSessionCookie } from "@/lib/userAuth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  const userId = await verifyUserCredentials(email, password);
  if (!userId) {
    return NextResponse.redirect(new URL("/login?error=1", request.url), 303);
  }

  await setUserSessionCookie(userId);
  return NextResponse.redirect(new URL("/dashboard", request.url), 303);
}
