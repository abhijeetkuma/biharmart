import Link from "next/link";
import { notFound } from "next/navigation";
import { pageHeadingClass, pageSubClass, cardClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";

type Application = {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  resume_url: string | null;
  created_at: string;
};

export default async function AdminJobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [jobResult, applicationsResult] = await Promise.all([
    connectionPool.query(
      `select j.id, j.title, u.name as posted_by, u.email as posted_by_email
       from jobs j join users u on u.id = j.user_id where j.id = $1`,
      [id]
    ),
    connectionPool.query(
      `select id, name, email, phone, message, resume_url, created_at
       from job_applications
       where job_id = $1
       order by created_at desc`,
      [id]
    ),
  ]);

  const job = jobResult.rows[0];
  if (!job) notFound();

  const applications: Application[] = applicationsResult.rows;

  return (
    <div className="max-w-3xl mx-auto">
      <Link href="/admin/jobs" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Jobs
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-1`}>Applications for {job.title}</h1>
      <p className={`${pageSubClass} mb-6`}>
        Posted by {job.posted_by} ({job.posted_by_email}) &middot; {applications.length} application
        {applications.length === 1 ? "" : "s"}
      </p>

      {applications.length === 0 ? (
        <div className={`${cardClass} p-10 text-center text-admin-ink-subtle`}>No applications yet.</div>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map((application) => (
            <div key={application.id} className={`${cardClass} p-5`}>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <h2 className="font-semibold text-admin-ink">{application.name}</h2>
                <span className="text-xs text-admin-ink-subtle">
                  {new Date(application.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="mt-2 flex flex-col gap-1 text-sm text-admin-ink-muted">
                <p>
                  <span className="text-admin-ink-subtle">Email: </span>
                  <a href={`mailto:${application.email}`} className="hover:underline">
                    {application.email}
                  </a>
                </p>
                <p>
                  <span className="text-admin-ink-subtle">Phone: </span>
                  <a href={`tel:${application.phone}`} className="hover:underline">
                    {application.phone}
                  </a>
                </p>
                {application.message && (
                  <p className="mt-1">
                    <span className="text-admin-ink-subtle">Cover Note: </span>
                    {application.message}
                  </p>
                )}
                {application.resume_url && (
                  <p className="mt-1">
                    <a
                      href={application.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-admin-accent hover:underline"
                    >
                      View Resume &rarr;
                    </a>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
