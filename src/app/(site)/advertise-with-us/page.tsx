import type { Metadata } from "next";
import { containerClass, inputClass, labelClass, primaryButtonClass } from "@/lib/siteUi";
import { ADVERTISEMENT_POSITIONS } from "@/lib/advertisements";
import { buildMetadata } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Advertise With Us",
  description:
    "Promote your business to customers across Bihar. Book homepage and listing-page ad placements on Biharmart — submit your details and our team will get in touch.",
  path: "/advertise-with-us",
});

export default async function AdvertiseWithUsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const { error, success } = await searchParams;

  return (
    <div className={`${containerClass} py-14 sm:py-20 flex justify-center`}>
      <div className="w-full max-w-xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00] text-center mb-2">Advertise With Us</h1>
        <p className="text-sm text-gray-600 text-center mb-8">
          Submit your banner ad for review. Once approved by our team, it will go live on the site for your
          chosen dates.
        </p>

        {success && (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 mb-4">
            Thanks! Your ad request has been submitted and is pending review.
          </p>
        )}
        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 mb-4">{error}</p>
        )}

        <form
          action="/api/advertisements"
          method="POST"
          encType="multipart/form-data"
          className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-8 shadow-sm"
        >
          <label className={labelClass}>
            Ad Title
            <input name="title" required className={inputClass} />
          </label>

          <label className={labelClass}>
            Banner Image
            <input name="banner_image" type="file" accept="image/*" required className={inputClass} />
          </label>

          <label className={labelClass}>
            Link URL
            <input name="link_url" type="url" placeholder="https://" className={inputClass} />
          </label>

          <label className={labelClass}>
            Display Position
            <select name="display_position" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Select a position
              </option>
              {ADVERTISEMENT_POSITIONS.map((position) => (
                <option key={position.value} value={position.value}>
                  {position.label}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className={labelClass}>
              Start Date
              <input name="start_date" type="date" required className={inputClass} />
            </label>
            <label className={labelClass}>
              End Date
              <input name="end_date" type="date" required className={inputClass} />
            </label>
          </div>

          <div className="border-t border-gray-200 pt-4 mt-2 flex flex-col gap-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Contact Details</p>
            <label className={labelClass}>
              Your Name
              <input name="contact_name" required className={inputClass} />
            </label>
            <label className={labelClass}>
              Email
              <input name="contact_email" type="email" required className={inputClass} />
            </label>
            <label className={labelClass}>
              Phone
              <input name="contact_phone" type="tel" className={inputClass} />
            </label>
          </div>

          <button type="submit" className={`${primaryButtonClass} mt-2 w-full`}>
            Submit for Review
          </button>
        </form>
      </div>
    </div>
  );
}
