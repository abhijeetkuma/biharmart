import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
import { fieldOrNull } from "@/lib/listings";
import { slugify, uniqueSlug } from "@/lib/slug";
import connectionPool from "../../../../../db";

export async function POST(request: NextRequest) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const formData = await request.formData();
  const title = String(formData.get("title") || "").trim();
  if (!title) {
    return NextResponse.redirect(new URL("/dashboard/jobs/new?error=Job+title+is+required", request.url), 303);
  }

  const positions = Math.max(1, Number(formData.get("positions")) || 1);

  const slug = await uniqueSlug(slugify(title), async (candidate) => {
    const existing = await connectionPool.query("select id from jobs where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });

  await connectionPool.query(
    `insert into jobs (user_id, title, slug, description, skills_required, experience, positions, location)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      session.userId,
      title,
      slug,
      fieldOrNull(formData, "description"),
      fieldOrNull(formData, "skills_required"),
      fieldOrNull(formData, "experience"),
      positions,
      fieldOrNull(formData, "location"),
    ]
  );

  return NextResponse.redirect(new URL("/dashboard/jobs", request.url), 303);
}
