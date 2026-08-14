"use client";

import { useRef, useState } from "react";
import { cardClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";
import { WEEKDAYS, type ListingHours } from "@/lib/weekdays";
import RichTextEditor from "@/components/RichTextEditorField";
import CityStateFields, { type CityOption, type StateOption } from "@/components/CityStateFields";

type Category = {
  id: number;
  name: string;
};

type Market = {
  id: number;
  name: string;
};

type Mall = {
  id: number;
  name: string;
};

type Brand = {
  id: number;
  name: string;
};

export type ListingFormValues = {
  name?: string;
  description?: string;
  brief_description?: string;
  services?: string;
  contact_person?: string;
  status?: string;
  address?: string;
  area?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
  website?: string;
  hours?: ListingHours[];
  category_ids?: number[];
  market_ids?: number[];
  mall_ids?: number[];
  brand_ids?: number[];
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
};

function toTimeInputValue(value?: string) {
  return value ? value.slice(0, 5) : "";
}

const STEPS = ["Basic Info", "Location & Contact", "Hours", "Images", "SEO"] as const;

export default function ListingFormWizard({
  categories,
  markets,
  malls,
  brands,
  states,
  cities,
  action,
  values = {},
  submitLabel = "Save Business Listing",
  showStatus = true,
}: {
  categories: Category[];
  markets: Market[];
  malls: Mall[];
  brands: Brand[];
  states: StateOption[];
  cities: CityOption[];
  action: string;
  values?: ListingFormValues;
  submitLabel?: string;
  showStatus?: boolean;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [nameError, setNameError] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  function goNext() {
    if (stepIndex === 0 && !nameRef.current?.value.trim()) {
      setNameError(true);
      nameRef.current?.focus();
      return;
    }
    setNameError(false);
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function goToStep(i: number) {
    setStepIndex(i);
  }

  return (
    <form action={action} method="POST" encType="multipart/form-data" className="flex flex-col gap-6">
      <div>
        <ol className="flex items-center overflow-x-auto pb-1">
          {STEPS.map((s, i) => {
            const isActive = i === stepIndex;
            const isDone = i < stepIndex;
            return (
              <li key={s} className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => goToStep(i)}
                  className={`flex items-center gap-2 rounded-full px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    isActive ? "bg-black text-white" : isDone ? "text-black hover:bg-gray-100" : "text-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                      isActive
                        ? "bg-white text-black"
                        : isDone
                          ? "bg-black text-white"
                          : "border border-gray-300 bg-white text-gray-400"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </span>
                  <span className="hidden sm:inline">{s}</span>
                </button>
                {i < STEPS.length - 1 && <span className="h-px w-3 sm:w-6 bg-gray-200" aria-hidden />}
              </li>
            );
          })}
        </ol>
        <p className="mt-1 text-xs text-gray-500">
          Step {stepIndex + 1} of {STEPS.length}: {step}
        </p>
      </div>

      <div className={`${cardClass} p-6`}>
        <div hidden={step !== "Basic Info"} className="flex flex-col gap-4">
          <label className={labelClass}>
            Business Name
            <input
              ref={nameRef}
              name="name"
              required
              defaultValue={values.name}
              onChange={() => setNameError(false)}
              className={`${inputClass} ${nameError ? "border-red-400 focus:ring-red-400 focus:border-red-400" : ""}`}
            />
            {nameError && <span className="text-xs font-normal text-red-600">Business name is required.</span>}
          </label>

          <label className={labelClass}>
            Brief Description
            <textarea
              name="brief_description"
              rows={2}
              placeholder="Short summary shown in listings and search results"
              defaultValue={values.brief_description}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Description
            <RichTextEditor name="description" defaultValue={values.description} />
          </label>

          <label className={labelClass}>
            Services
            <textarea
              name="services"
              rows={3}
              placeholder="One service per line"
              defaultValue={values.services}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Categories
            <select
              name="category_ids"
              multiple
              size={Math.min(6, Math.max(3, categories.length))}
              defaultValue={(values.category_ids ?? []).map(String)}
              className={inputClass}
            >
              <option value="">Select Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-gray-500">Hold Ctrl/Cmd to select multiple categories.</span>
          </label>

          <label className={labelClass}>
            Markets
            <select
              name="market_ids"
              multiple
              size={Math.min(6, Math.max(3, markets.length))}
              defaultValue={(values.market_ids ?? []).map(String)}
              className={inputClass}
            >
              <option value="">Select Markets</option>
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-gray-500">Hold Ctrl/Cmd to select multiple markets.</span>
          </label>

          <label className={labelClass}>
            Malls / Complex
            <select
              name="mall_ids"
              multiple
              size={Math.min(6, Math.max(3, malls.length))}
              defaultValue={(values.mall_ids ?? []).map(String)}
              className={inputClass}
            >
              <option value="">Select Malls / Complex</option>
              {malls.map((mall) => (
                <option key={mall.id} value={mall.id}>
                  {mall.name}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-gray-500">Hold Ctrl/Cmd to select multiple malls.</span>
          </label>

          <label className={labelClass}>
            Brands
            <select
              name="brand_ids"
              multiple
              size={Math.min(6, Math.max(3, brands.length))}
              defaultValue={(values.brand_ids ?? []).map(String)}
              className={inputClass}
            >
              <option value="">Select Brands</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-gray-500">Hold Ctrl/Cmd to select multiple brands.</span>
          </label>

          {showStatus && (
            <label className={labelClass}>
              Status
              <select name="status" defaultValue={values.status ?? "A"} className={inputClass}>
                <option value="A">Active</option>
                <option value="D">Inactive</option>
                <option value="P">Pending Approval</option>
              </select>
            </label>
          )}
        </div>

        <div hidden={step !== "Location & Contact"} className="flex flex-col gap-4">
          <label className={labelClass}>
            Contact Person
            <input name="contact_person" defaultValue={values.contact_person} className={inputClass} />
          </label>

          <label className={labelClass}>
            Address
            <input name="address" defaultValue={values.address} className={inputClass} />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className={labelClass}>
              Area
              <input name="area" defaultValue={values.area} className={inputClass} />
            </label>
            <label className={labelClass}>
              Landmark
              <input name="landmark" defaultValue={values.landmark} className={inputClass} />
            </label>
            <CityStateFields
              states={states}
              cities={cities}
              defaultState={values.state ?? "Bihar"}
              defaultCity={values.city}
              labelClassName={labelClass}
              inputClassName={inputClass}
            />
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

          <label className={labelClass}>
            Website
            <input name="website" type="url" placeholder="https://" defaultValue={values.website} className={inputClass} />
          </label>
        </div>

        <div hidden={step !== "Hours"} className="flex flex-col gap-3">
          {WEEKDAYS.map((day) => {
            const dayValues = values.hours?.find((h) => h.day_of_week === day.value);
            return (
              <div key={day.value} className="grid grid-cols-[1fr_auto_1fr_1fr] items-center gap-3">
                <span className="text-sm font-medium text-gray-700">{day.label}</span>
                <label className="flex items-center gap-1.5 text-xs text-gray-500">
                  <input type="checkbox" name={`hours_${day.value}_closed`} defaultChecked={dayValues?.is_closed ?? false} />
                  Closed
                </label>
                <input
                  name={`hours_${day.value}_open`}
                  type="time"
                  defaultValue={toTimeInputValue(dayValues?.opens_at ?? undefined)}
                  className={inputClass}
                />
                <input
                  name={`hours_${day.value}_close`}
                  type="time"
                  defaultValue={toTimeInputValue(dayValues?.closes_at ?? undefined)}
                  className={inputClass}
                />
              </div>
            );
          })}
        </div>

        <div hidden={step !== "Images"} className="flex flex-col gap-4">
          <label className={labelClass}>
            Business Listing Images
            <input name="images" type="file" accept="image/*" multiple className={inputClass} />
          </label>
        </div>

        <div hidden={step !== "SEO"} className="flex flex-col gap-4">
          <label className={labelClass}>
            Meta Title
            <input
              name="meta_title"
              placeholder="auto-generated from name/address if left blank"
              defaultValue={values.meta_title}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Meta Description
            <textarea
              name="meta_description"
              rows={2}
              placeholder="auto-generated from description/address/pincode/phone if left blank"
              defaultValue={values.meta_description}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Meta Keywords
            <input
              name="meta_keywords"
              placeholder="auto-generated if left blank (comma, separated)"
              defaultValue={values.meta_keywords}
              className={inputClass}
            />
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className={`${secondaryButtonClass} ${isFirst ? "invisible" : ""}`}
        >
          &larr; Back
        </button>
        {isLast ? (
          <button type="submit" className={primaryButtonClass}>
            {submitLabel}
          </button>
        ) : (
          <button type="button" onClick={goNext} className={primaryButtonClass}>
            Next &rarr;
          </button>
        )}
      </div>
    </form>
  );
}
