import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import { cardClass, containerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";
import StatusBadge from "@/components/admin/StatusBadge";
import connectionPool from "../../../../../db";

type Job = {
  id: number;
  title: string;
  location: string | null;
  positions: number;
  status: string;
  job_status: string;
  created_at: string;
  application_count: number;
};

export default async function DashboardJobsPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const result = await connectionPool.query(
    `select j.id, j.title, j.location, j.positions, j.status, j.job_status, j.created_at,
       (select count(*)::int from job_applications ja where ja.job_id = j.id) as application_count
     from jobs j where j.user_id = $1 order by j.created_at desc`,
    [session.userId]
  );
  const jobs: Job[] = result.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <Link href="/dashboard" className="text-sm text-black hover:underline">
            &larr; Back to My Business Listings
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00] mt-2">My Job Posts</h1>
          <p className="text-sm text-gray-600 mt-1">
            {jobs.length} job post{jobs.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link href="/dashboard/jobs/new" className={primaryButtonClass}>
          + Post New Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>You haven&apos;t posted any jobs yet.</div>
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <div key={job.id} className={`${cardClass} p-5 flex items-center justify-between gap-4 flex-wrap`}>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-semibold text-black">{job.title}</h2>
                  <StatusBadge value={job.status} kind="enquiry" />
                  {job.job_status === "closed" && (
                    <span className="inline-flex items-center rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                      Closed
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {job.location ?? "-"} &middot; {job.positions} position{job.positions === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/dashboard/jobs/${job.id}/applications`}
                  className="text-sm font-medium text-black hover:underline"
                >
                  {job.application_count} application{job.application_count === 1 ? "" : "s"}
                </Link>
                {job.job_status === "open" && (
                  <form action={`/api/dashboard/jobs/${job.id}`} method="POST">
                    <input type="hidden" name="action" value="close" />
                    <button type="submit" className={secondaryButtonClass}>
                      Close Job
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
