import Link from "next/link";
import { notFound } from "next/navigation";
import { badgeClass, containerClass } from "@/lib/siteUi";
import JobViewTracker from "@/components/JobViewTracker";
import JobApplyModal from "@/components/JobApplyModal";
import connectionPool from "../../../../../db";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const result = await connectionPool.query(
    `select j.id, j.slug, j.title, j.description, j.skills_required, j.experience, j.positions, j.location,
       j.job_status, j.views_count, j.created_at, u.name as posted_by
     from jobs j
     join users u on u.id = j.user_id
     where j.slug = $1 and j.status = 'A'`,
    [slug]
  );
  const job = result.rows[0];
  if (!job) notFound();

  return (
    <div className={`${containerClass} py-10 sm:py-14 max-w-3xl mx-auto`}>
      <JobViewTracker slug={job.slug} />

      <Link href="/jobs" className="text-sm font-medium text-black hover:underline">
        &larr; Back to Jobs
      </Link>

      <div className="mt-4 mb-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">{job.title}</h1>
          {job.job_status === "closed" && (
            <span className={`${badgeClass} bg-gray-200 text-gray-600`}>Closed</span>
          )}
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Posted by {job.posted_by} &middot; {job.views_count} view{job.views_count === 1 ? "" : "s"}
        </p>
      </div>

      {job.job_status === "open" ? (
        <div className="mb-8">
          <JobApplyModal slug={job.slug} jobTitle={job.title} />
        </div>
      ) : (
        <p className="mb-8 text-sm text-gray-500">This job is no longer accepting applications.</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">Location</p>
          <p className="text-sm font-medium text-black mt-0.5">{job.location ?? "-"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">Experience</p>
          <p className="text-sm font-medium text-black mt-0.5">{job.experience ?? "-"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">Positions</p>
          <p className="text-sm font-medium text-black mt-0.5">{job.positions}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">Status</p>
          <p className="text-sm font-medium text-black mt-0.5">{job.job_status === "open" ? "Open" : "Closed"}</p>
        </div>
      </div>

      {job.description && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2">Job Description</h2>
          <p className="text-sm text-gray-700 whitespace-pre-line">{job.description}</p>
        </div>
      )}

      {job.skills_required && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2">Skills Required</h2>
          <p className="text-sm text-gray-700 whitespace-pre-line">{job.skills_required}</p>
        </div>
      )}
    </div>
  );
}
