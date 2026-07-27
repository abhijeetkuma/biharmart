import { NextRequest, NextResponse } from "next/server";
import { createUser, setUserSessionCookie } from "@/lib/userAuth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirm_password") || "");

  if (!name || !email || !password) {
    return NextResponse.redirect(new URL("/register?error=All+required+fields+must+be+filled", request.url), 303);
  }
  if (password !== confirmPassword) {
    return NextResponse.redirect(new URL("/register?error=Passwords+do+not+match", request.url), 303);
  }
  if (password.length < 6) {
    return NextResponse.redirect(new URL("/register?error=Password+must+be+at+least+6+characters", request.url), 303);
  }

  const userId = await createUser({ name, email, phone: phone || null, password });
  if (!userId) {
    return NextResponse.redirect(new URL("/register?error=Email+is+already+registered", request.url), 303);
  }

  await setUserSessionCookie(userId);
  return NextResponse.redirect(new URL("/dashboard", request.url), 303);
}
