import { NextRequest, NextResponse } from "next/server";
import { clearUserSessionCookie } from "@/lib/userAuth";

export async function POST(request: NextRequest) {
  await clearUserSessionCookie();
  return NextResponse.redirect(new URL("/login", request.url), 303);
}
