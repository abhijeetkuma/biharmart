import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";

type Category = {
  id: number;
  name: string;
};

export type ShopFormValues = {
  name?: string;
  description?: string;
  category_id?: number | null;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
  opening_time?: string;
  closing_time?: string;
  days_open?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
};

function toTimeInputValue(value?: string) {
  return value ? value.slice(0, 5) : "";
}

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

export default function ShopForm({
  categories,
  action,
  values = {},
  submitLabel = "Save Shop",
}: {
  categories: Category[];
  action: string;
  values?: ShopFormValues;
  submitLabel?: string;
}) {
  return (
    <form action={action} method="POST" encType="multipart/form-data" className="flex flex-col gap-6">
      <SectionCard title="Basic Info">
        <label className={labelClass}>
          Shop Name
          <input name="name" required defaultValue={values.name} className={inputClass} />
        </label>

        <label className={labelClass}>
          Description
          <textarea
            name="description"
            rows={4}
            defaultValue={values.description}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Category
          <select name="category_id" defaultValue={values.category_id ?? ""} className={inputClass}>
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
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
            Phone
            <input name="phone" defaultValue={values.phone} className={inputClass} />
          </label>
        </div>

        <label className={labelClass}>
          Email
          <input name="email" type="email" defaultValue={values.email} className={inputClass} />
        </label>
      </SectionCard>

      <SectionCard title="Hours">
        <div className="grid grid-cols-2 gap-4">
          <label className={labelClass}>
            Opening Time
            <input
              name="opening_time"
              type="time"
              defaultValue={toTimeInputValue(values.opening_time)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Closing Time
            <input
              name="closing_time"
              type="time"
              defaultValue={toTimeInputValue(values.closing_time)}
              className={inputClass}
            />
          </label>
        </div>

        <label className={labelClass}>
          Days Open
          <input name="days_open" placeholder="Mon-Sat" defaultValue={values.days_open} className={inputClass} />
        </label>
      </SectionCard>

      <SectionCard title="Images">
        <label className={labelClass}>
          Shop Images
          <input name="images" type="file" accept="image/*" multiple className={inputClass} />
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
