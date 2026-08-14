import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";

export type MallFormValues = {
  name?: string;
  about_us?: string;
  status?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  mobile_number?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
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

export default function MallForm({
  action,
  values = {},
  submitLabel = "Save Mall / Complex",
}: {
  action: string;
  values?: MallFormValues;
  submitLabel?: string;
}) {
  return (
    <form action={action} method="POST" encType="multipart/form-data" className="flex flex-col gap-6">
      <SectionCard title="Basic Info">
        <label className={labelClass}>
          Mall / Complex Name
          <input name="name" required defaultValue={values.name} className={inputClass} />
        </label>

        <label className={labelClass}>
          About Us
          <textarea name="about_us" rows={4} defaultValue={values.about_us} className={inputClass} />
        </label>

        <label className={labelClass}>
          Status
          <select name="status" defaultValue={values.status ?? "A"} className={inputClass}>
            <option value="A">Active</option>
            <option value="D">Inactive</option>
          </select>
        </label>
      </SectionCard>

      <SectionCard title="Location & Contact">
        <label className={labelClass}>
          Address
          <input name="address" defaultValue={values.address} className={inputClass} />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className={labelClass}>
            City
            <input name="city" defaultValue={values.city} className={inputClass} />
          </label>
          <label className={labelClass}>
            State
            <input name="state" defaultValue={values.state ?? "Bihar"} className={inputClass} />
          </label>
          <label className={labelClass}>
            Pincode
            <input name="pincode" defaultValue={values.pincode} className={inputClass} />
          </label>
          <label className={labelClass}>
            Mobile Number
            <input name="mobile_number" defaultValue={values.mobile_number} className={inputClass} />
          </label>
        </div>
      </SectionCard>

      <SectionCard title="Banner Image">
        <label className={labelClass}>
          Banner Image
          <input name="banner_image" type="file" accept="image/*" className={inputClass} />
        </label>
      </SectionCard>

      <SectionCard title="SEO">
        <label className={labelClass}>
          Meta Title
          <input name="meta_title" defaultValue={values.meta_title} className={inputClass} />
        </label>
        <label className={labelClass}>
          Meta Description
          <textarea
            name="meta_description"
            rows={2}
            defaultValue={values.meta_description}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Meta Keywords
          <input
            name="meta_keywords"
            placeholder="comma, separated"
            defaultValue={values.meta_keywords}
            className={inputClass}
          />
        </label>
      </SectionCard>

      <button type="submit" className={`${primaryButtonClass} self-start`}>
        {submitLabel}
      </button>
    </form>
  );
}
