import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import connectionPool from "../../../../../../db";

const ALLOWED_RESUME_EXTENSIONS = [".pdf", ".doc", ".docx"];

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const jobResult = await connectionPool.query(
    "select id from jobs where slug = $1 and status = 'A' and job_status = 'open'",
    [slug]
  );
  const job = jobResult.rows[0];
  if (!job) {
    return NextResponse.json({ ok: false, error: "This job is not accepting applications" }, { status: 404 });
  }

  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const resume = formData.get("resume");

  if (!name || !email || !phone) {
    return NextResponse.json({ ok: false, error: "Name, email and phone are required" }, { status: 400 });
  }

  if (!(resume instanceof File) || resume.size === 0) {
    return NextResponse.json({ ok: false, error: "A resume is required" }, { status: 400 });
  }
  const extMatch = resume.name.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : "";
  if (!ALLOWED_RESUME_EXTENSIONS.includes(ext)) {
    return NextResponse.json({ ok: false, error: "Resume must be a PDF, DOC or DOCX file" }, { status: 400 });
  }

  const result = await connectionPool.query(
    `insert into job_applications (job_id, name, email, phone, message)
     values ($1, $2, $3, $4, $5)
     returning id`,
    [job.id, name, email, phone, message || null]
  );
  const applicationId = result.rows[0].id as number;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "job-applications", String(applicationId));
  await mkdir(uploadDir, { recursive: true });
  const filename = `resume${ext}`;
  const buffer = Buffer.from(await resume.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  const resumeUrl = `/uploads/job-applications/${applicationId}/${filename}`;
  await connectionPool.query("update job_applications set resume_url = $1 where id = $2", [
    resumeUrl,
    applicationId,
  ]);

  return NextResponse.json({ ok: true });
}
