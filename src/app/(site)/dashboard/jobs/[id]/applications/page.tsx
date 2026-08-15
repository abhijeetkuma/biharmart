import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import { cardClass, containerClass } from "@/lib/siteUi";
import connectionPool from "../../../../../../../db";

type Application = {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  resume_url: string | null;
  created_at: string;
};

export default async function JobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const [jobResult, applicationsResult] = await Promise.all([
    connectionPool.query("select id, title, user_id from jobs where id = $1", [id]),
    connectionPool.query(
      `select id, name, email, phone, message, resume_url, created_at
       from job_applications
       where job_id = $1
       order by created_at desc`,
      [id]
    ),
  ]);

  const job = jobResult.rows[0];
  if (!job || job.user_id !== session.userId) notFound();

  const applications: Application[] = applicationsResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-3xl mx-auto">
        <Link href="/dashboard/jobs" className="text-sm text-black hover:underline">
          &larr; Back to My Job Posts
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-1">Applications for {job.title}</h1>
        <p className="text-sm text-gray-600 mb-6">
          {applications.length} application{applications.length === 1 ? "" : "s"}
        </p>

        {applications.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-gray-600`}>
            No applications yet. Applicants who apply to this job will appear here.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {applications.map((application) => (
              <div key={application.id} className={`${cardClass} p-5`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <h2 className="font-semibold text-black">{application.name}</h2>
                  <span className="text-xs text-gray-500">
                    {new Date(application.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-2 flex flex-col gap-1 text-sm text-gray-700">
                  <p>
                    <span className="text-gray-500">Email: </span>
                    <a href={`mailto:${application.email}`} className="hover:underline">
                      {application.email}
                    </a>
                  </p>
                  <p>
                    <span className="text-gray-500">Phone: </span>
                    <a href={`tel:${application.phone}`} className="hover:underline">
                      {application.phone}
                    </a>
                  </p>
                  {application.message && (
                    <p className="mt-1">
                      <span className="text-gray-500">Cover Note: </span>
                      {application.message}
                    </p>
                  )}
                  {application.resume_url && (
                    <p className="mt-1">
                      <a
                        href={application.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-black hover:underline"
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
    </div>
  );
}
