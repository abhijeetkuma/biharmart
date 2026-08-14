import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";
import { ADVERTISEMENT_POSITIONS } from "@/lib/advertisements";

export type AdvertisementFormValues = {
  title?: string;
  link_url?: string;
  display_position?: string;
  start_date?: string | Date;
  end_date?: string | Date;
  status?: string;
};

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={`${cardClass} p-6 flex flex-col gap-4`}>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {title}
      </h2>
      {children}
    </div>
  );
}

function toDateInputValue(value?: string | Date) {
  if (!value) return "";
  // pg returns `date` columns as JS Date objects constructed from local
  // date parts, not UTC — using local getters (not toISOString) avoids an
  // off-by-one-day shift in timezones ahead of UTC.
  if (typeof value === "string") return value.slice(0, 10);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdvertisementForm({
  action,
  values = {},
  submitLabel = "Save Advertisement",
  bannerRequired = true,
}: {
  action: string;
  values?: AdvertisementFormValues;
  submitLabel?: string;
  bannerRequired?: boolean;
}) {
  return (
    <form action={action} method="POST" encType="multipart/form-data" className="flex flex-col gap-6">
      <SectionCard title="Basic Info">
        <label className={labelClass}>
          Ad Title
          <input name="title" required defaultValue={values.title} className={inputClass} />
        </label>

        <label className={labelClass}>
          Banner Image
          <input
            name="banner_image"
            type="file"
            accept="image/*"
            required={bannerRequired}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Link URL
          <input
            name="link_url"
            type="url"
            placeholder="https://"
            defaultValue={values.link_url}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Display Position
          <select name="display_position" required defaultValue={values.display_position ?? ""} className={inputClass}>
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
            <input
              name="start_date"
              type="date"
              required
              defaultValue={toDateInputValue(values.start_date)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            End Date
            <input
              name="end_date"
              type="date"
              required
              defaultValue={toDateInputValue(values.end_date)}
              className={inputClass}
            />
          </label>
        </div>

        <label className={labelClass}>
          Status
          <select name="status" defaultValue={values.status ?? "A"} className={inputClass}>
            <option value="A">Active</option>
            <option value="P">Pending</option>
            <option value="D">Rejected</option>
          </select>
        </label>
      </SectionCard>

      <button type="submit" className={`${primaryButtonClass} self-start`}>
        {submitLabel}
      </button>
    </form>
  );
}
