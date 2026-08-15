import Link from "next/link";
import { pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Job = {
  id: number;
  title: string;
  location: string | null;
  positions: number;
  posted_by: string;
  posted_by_email: string;
  status: string;
  job_status: string;
  application_count: number;
};

export default async function AdminJobsPage() {
  const result = await connectionPool.query(`
    select j.id, j.title, j.location, j.positions, j.status, j.job_status,
      u.name as posted_by, u.email as posted_by_email,
      (select count(*)::int from job_applications ja where ja.job_id = j.id) as application_count
    from jobs j
    join users u on u.id = j.user_id
    order by j.created_at desc
  `);
  const jobs: Job[] = result.rows;

  return (
    <div>
      <div className="mb-6">
        <h1 className={pageHeadingClass}>Jobs</h1>
        <p className={pageSubClass}>
          {jobs.length} job post{jobs.length === 1 ? "" : "s"} total
        </p>
      </div>

      {jobs.length === 0 ? (
        <EmptyState message="No job posts submitted yet." />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Title</AdminTableCell>
            <AdminTableCell header>Location</AdminTableCell>
            <AdminTableCell header>Positions</AdminTableCell>
            <AdminTableCell header>Posted By</AdminTableCell>
            <AdminTableCell header>Job Status</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header>Applications</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {jobs.map((job) => (
              <AdminTableRow key={job.id}>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{job.title}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{job.location ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{job.positions}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted block">{job.posted_by}</span>
                  <span className="text-admin-ink-subtle text-xs block">{job.posted_by_email}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted capitalize">{job.job_status}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={job.status} kind="enquiry" />
                </AdminTableCell>
                <AdminTableCell>
                  <Link
                    href={`/admin/jobs/${job.id}/applications`}
                    className="font-medium text-admin-accent hover:underline"
                  >
                    {job.application_count}
                  </Link>
                </AdminTableCell>
                <AdminTableCell align="right">
                  <div className="flex justify-end gap-3">
                    {job.status !== "A" && (
                      <form action={`/api/admin/jobs/${job.id}`} method="POST">
                        <input type="hidden" name="status" value="A" />
                        <button type="submit" className="font-medium text-[#0ca30c] hover:underline">
                          Approve
                        </button>
                      </form>
                    )}
                    {job.status !== "D" && (
                      <form action={`/api/admin/jobs/${job.id}`} method="POST">
                        <input type="hidden" name="status" value="D" />
                        <button type="submit" className="font-medium text-[#d03b3b] hover:underline">
                          Reject
                        </button>
                      </form>
                    )}
                  </div>
                </AdminTableCell>
              </AdminTableRow>
            ))}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
