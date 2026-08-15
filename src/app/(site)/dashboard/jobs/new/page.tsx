import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import { containerClass, inputClass, labelClass, primaryButtonClass } from "@/lib/siteUi";

export default async function NewJobPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const { error } = await searchParams;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard/jobs" className="text-sm text-black hover:underline">
          &larr; Back to My Job Posts
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-2">Post New Job</h1>
        <p className="text-sm text-gray-600 mb-6">
          Your job post will be reviewed by an admin before it appears publicly.
        </p>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 mb-4">{error}</p>}

        <form
          action="/api/dashboard/jobs"
          method="POST"
          className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-8 shadow-sm"
        >
          <label className={labelClass}>
            Job Title
            <input name="title" required className={inputClass} />
          </label>

          <label className={labelClass}>
            Job Description
            <textarea name="description" rows={5} className={inputClass} />
          </label>

          <label className={labelClass}>
            Skills Required
            <textarea name="skills_required" rows={3} placeholder="One skill per line" className={inputClass} />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className={labelClass}>
              Experience Required
              <input name="experience" placeholder="e.g. 2-4 years" className={inputClass} />
            </label>
            <label className={labelClass}>
              No. of Positions
              <input name="positions" type="number" min={1} defaultValue={1} required className={inputClass} />
            </label>
          </div>

          <label className={labelClass}>
            Job Location
            <input name="location" className={inputClass} />
          </label>

          <button type="submit" className={`${primaryButtonClass} mt-2 w-full`}>
            Submit Job Post
          </button>
        </form>
      </div>
    </div>
  );
}
