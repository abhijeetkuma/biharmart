import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const { id } = await params;
  const formData = await request.formData();
  const action = String(formData.get("action") || "");

  if (action !== "close") {
    return NextResponse.redirect(new URL("/dashboard/jobs?error=Invalid+action", request.url), 303);
  }

  await connectionPool.query(
    "update jobs set job_status = 'closed', updated_at = now() where id = $1 and user_id = $2",
    [id, session.userId]
  );

  return NextResponse.redirect(new URL("/dashboard/jobs", request.url), 303);
}
