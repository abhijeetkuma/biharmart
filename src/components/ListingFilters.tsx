"use client";

import Link from "next/link";
import { useState } from "react";
import { cardClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";

type Category = { id: number; name: string };
type Market = { id: number; name: string };
type Mall = { id: number; name: string };

type FilterValues = {
  category?: string;
  market?: string;
  mall?: string;
  pincode?: string;
  area?: string;
  landmark?: string;
};

const filterFieldClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm transition-all duration-150 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-black";

function buildFilterHref(values: FilterValues, omitKey: keyof FilterValues) {
  const params = new URLSearchParams();
  (Object.keys(values) as (keyof FilterValues)[]).forEach((key) => {
    if (key === omitKey) return;
    const v = values[key];
    if (v) params.set(key, v);
  });
  const qs = params.toString();
  return qs ? `/listings?${qs}` : "/listings";
}

export default function ListingFilters({
  categories,
  markets,
  malls,
  values,
  hasFilters,
}: {
  categories: Category[];
  markets: Market[];
  malls: Mall[];
  values: FilterValues;
  hasFilters: boolean;
}) {
  const [open, setOpen] = useState(false);

  const activeFilters: { key: keyof FilterValues; label: string }[] = [
    values.category
      ? { key: "category", label: categories.find((c) => String(c.id) === values.category)?.name ?? "Category" }
      : null,
    values.market
      ? { key: "market", label: markets.find((m) => String(m.id) === values.market)?.name ?? "Market" }
      : null,
    values.mall
      ? { key: "mall", label: malls.find((m) => String(m.id) === values.mall)?.name ?? "Mall" }
      : null,
    values.pincode ? { key: "pincode", label: values.pincode } : null,
    values.area ? { key: "area", label: values.area } : null,
    values.landmark ? { key: "landmark", label: values.landmark } : null,
  ].filter((f): f is { key: keyof FilterValues; label: string } => f !== null);

  return (
    <div className="mb-8">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`${secondaryButtonClass} w-full justify-between transition-transform active:scale-[0.98] lg:hidden`}
      >
        <span className="flex items-center gap-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 4h18M6 8h12M9 12h6M11 16h2"
            />
          </svg>
          Filters
          {activeFilters.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1.5 text-xs font-semibold text-white">
              {activeFilters.length}
            </span>
          )}
        </span>
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out lg:!grid-rows-[1fr] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <form
            action="/listings"
            method="GET"
            className={`${cardClass} mt-3 grid grid-cols-1 items-end gap-4 p-5 sm:grid-cols-2 lg:mt-0 lg:grid-cols-6`}
          >
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Category
              <select name="category" defaultValue={values.category ?? ""} className={filterFieldClass}>
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Market
              <select name="market" defaultValue={values.market ?? ""} className={filterFieldClass}>
                <option value="">All Markets</option>
                {markets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Mall / Complex
              <select name="mall" defaultValue={values.mall ?? ""} className={filterFieldClass}>
                <option value="">All Malls</option>
                {malls.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Pincode
              <input name="pincode" defaultValue={values.pincode} placeholder="800001" className={filterFieldClass} />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Area
              <input name="area" defaultValue={values.area} placeholder="Boring Road" className={filterFieldClass} />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Landmark
              <input name="landmark" defaultValue={values.landmark} placeholder="City Mall" className={filterFieldClass} />
            </label>

            <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
              <button
                type="submit"
                className={`${primaryButtonClass} flex-1 transition-transform active:scale-[0.98] sm:flex-none`}
              >
                Apply Filters
              </button>
              {hasFilters && (
                <Link
                  href="/listings"
                  className={`${secondaryButtonClass} flex-1 text-center transition-transform active:scale-[0.98] sm:flex-none`}
                >
                  Clear Filters
                </Link>
              )}
            </div>
          </form>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <Link
              key={filter.key}
              href={buildFilterHref(values, filter.key)}
              className="group flex items-center gap-1.5 rounded-full border border-gray-300 bg-white py-1 pl-3 pr-2 text-xs font-medium text-black transition-colors hover:border-gray-400 hover:bg-gray-50"
            >
              {filter.label}
              <span className="flex h-4 w-4 items-center justify-center rounded-full text-gray-400 transition-colors group-hover:bg-gray-200 group-hover:text-black">
                <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
