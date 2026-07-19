import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";

export type BrandFormValues = {
  name?: string;
  slug?: string;
  about?: string;
  status?: string;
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

export default function BrandForm({
  action,
  values = {},
  submitLabel = "Save Brand",
}: {
  action: string;
  values?: BrandFormValues;
  submitLabel?: string;
}) {
  return (
    <form action={action} method="POST" encType="multipart/form-data" className="flex flex-col gap-6">
      <SectionCard title="Basic Info">
        <label className={labelClass}>
          Brand Name
          <input name="name" required defaultValue={values.name} className={inputClass} />
        </label>

        <label className={labelClass}>
          Slug
          <input
            name="slug"
            placeholder="auto-generated from name if left blank"
            defaultValue={values.slug}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          About Brand
          <textarea name="about" rows={4} defaultValue={values.about} className={inputClass} />
        </label>

        <label className={labelClass}>
          Status
          <select name="status" defaultValue={values.status ?? "A"} className={inputClass}>
            <option value="A">Active</option>
            <option value="D">Inactive</option>
          </select>
        </label>
      </SectionCard>

      <SectionCard title="Brand Image">
        <label className={labelClass}>
          Brand Image
          <input name="image" type="file" accept="image/*" className={inputClass} />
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
