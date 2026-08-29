import type { Metadata } from "next";
import Link from "next/link";
import { cardClass, containerClass } from "@/lib/siteUi";
import { buildMetadata } from "@/lib/site";
import connectionPool from "../../../../db";

export const metadata: Metadata = buildMetadata({
  title: "Jobs in Bihar",
  description:
    "Current job openings posted by businesses listed on Biharmart. Browse roles across Bihar by location, experience and skills, and apply directly.",
  path: "/jobs",
});

type Job = {
  id: number;
  title: string;
  slug: string;
  experience: string | null;
  positions: number;
  location: string | null;
  skills_required: string | null;
  created_at: string;
};

export default async function JobsPage() {
  const result = await connectionPool.query(
    `select id, title, slug, experience, positions, location, skills_required, created_at
     from jobs
     where status = 'A' and job_status = 'open'
     order by created_at desc`
  );
  const jobs: Job[] = result.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">Jobs</h1>
        <p className="text-sm text-gray-600 mt-1">
          {jobs.length} open job{jobs.length === 1 ? "" : "s"}
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>No open jobs right now.</div>
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.slug}`}
              className={`${cardClass} p-5 flex flex-col gap-2 hover:shadow-md hover:border-gray-400 transition-all`}
            >
              <h2 className="font-semibold text-lg leading-snug text-black">{job.title}</h2>
              {job.location && <p className="text-sm text-gray-600">{job.location}</p>}
              <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
                {job.experience && <span>{job.experience} experience</span>}
                <span>&middot;</span>
                <span>
                  {job.positions} position{job.positions === 1 ? "" : "s"}
                </span>
              </div>
              {job.skills_required && (
                <p className="text-sm text-gray-600 line-clamp-2 mt-1">{job.skills_required}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
